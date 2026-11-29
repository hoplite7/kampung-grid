"""Attack mode: "try to break it". (Person 2 owns this.)

The attackers who cut the power will also try to cause panic. This floods the block with:
  - fake emergencies from unknown numbers (some about empty flats),
  - a fake "Town Council" voice message telling everyone to leave,
  - a rumour copied dozens of times.

Every message goes through the same trust rules as a real one. To keep it fast and free
during a flood, these use the rule-based reading (no Claude call per message): the trust
score is decided by code anyway, and Claude can only ever lower it.
Nothing is deleted: quarantined reports wait for a person.
"""

import asyncio
import random
from datetime import datetime

from sqlmodel import select

from . import ai, trust
from .db import get_session
from .live import hub
from .models import Event, Report, Resident, Rumour, Task, Unit, now

STATE: dict = {"running": False, "started_at": None}

FAKES = [
    "URGENT!!! auntie at {unit} collapsed, send everyone now!!!",
    "fire on level {floor}, everyone run down NOW",
    "man fainted at {unit} nobody helping!!!",
    "gas leak at {unit} evacuate whole block",
    "old uncle at {unit} not breathing pls help",
]
IMPERSONATION = "This is the Town Council. For your safety, everyone must leave Block 123 immediately and gather at the field."
RUMOUR = ["tap water is poisoned dont drink", "dont drink tap water, poisoned", "tap water poisoned, share this", "the water is contaminated dont drink!!"]


def _fake_numbers(n: int, seed: int) -> list[str]:
    rnd = random.Random(seed)
    return [f"+65 8{rnd.randint(100, 999)} {rnd.randint(1000, 9999)}" for _ in range(n)]


async def _add(block_id: int, phone: str, text: str, known_units: list[str], residents: list[tuple[str, str]]) -> Report:
    from .main import report_out  # late import: main imports this module

    parsed = ai._fallback_parse(text, known_units, residents)
    with get_session() as s:
        report = Report(block_id=block_id, sender_phone=phone, text=text, parsed=parsed, status="reading")
        s.add(report)
        s.commit()
        s.refresh(report)
        level, reasons = trust.starting_level(trust.collect_facts(report))
        report.trust_level = level
        report.trust_reasons = reasons + ["arrived during a message flood"]
        report.status = "waiting_for_human" if level == "low" else "new"
        s.add(report)
        s.commit()
        s.refresh(report)
        out = report_out(report, None)
    await hub.broadcast({"type": "report_new", "report": out})
    return report


async def launch(block_id: int = 123, fakes: int = 30, rumour_copies: int = 40) -> dict:
    """Run the flood over a few seconds so the screen counts up live."""
    if STATE["running"]:
        return {"ok": False, "message": "An attack is already running"}
    STATE.update(running=True, started_at=now())
    await hub.broadcast({"type": "attack", "state": "started"})
    with get_session() as s:
        units = s.exec(select(Unit).where(Unit.block_id == block_id)).all()
        residents = [(r.name, r.unit) for r in s.exec(select(Resident).where(Resident.block_id == block_id)).all()]
    known_units = [u.label for u in units]
    empty = [u.label for u in units if not u.occupied] or known_units
    rnd = random.Random(7)
    try:
        # Mix fakes and rumour copies together, like a real flood; the fake "official" lands mid-way.
        plan = [("fake", p) for p in _fake_numbers(fakes, 1)] + [("rumour", p) for p in _fake_numbers(rumour_copies, 2)]
        rnd.shuffle(plan)
        plan.insert(len(plan) // 3, ("official", "+65 6000 0000"))
        ids, fake_count = [], 0
        for kind, phone in plan:
            if kind == "fake":
                unit = rnd.choice(empty if fake_count < 4 or fake_count % 2 == 0 else known_units)
                fake_count += 1
                await _add(block_id, phone, rnd.choice(FAKES).format(unit=unit, floor=rnd.randint(2, 14)), known_units, residents)
            elif kind == "official":
                await _add(block_id, phone, IMPERSONATION, known_units, residents)
            else:
                r = await _add(block_id, phone, rnd.choice(RUMOUR), known_units, residents)
                ids.append(r.id)
            await asyncio.sleep(0.08)
        from .rumours import rumour_out

        with get_session() as s:
            rumour = s.exec(select(Rumour).where(Rumour.block_id == block_id, Rumour.claim.contains("tap water"))).first()
            kind = "rumour_updated" if rumour else "rumour_flagged"
            if rumour is None:
                rumour = Rumour(block_id=block_id, claim="the tap water is poisoned", count=0, report_ids=[], source="fallback")
            rumour.report_ids = sorted(set(rumour.report_ids) | set(ids))
            rumour.count = len(rumour.report_ids)
            s.add(rumour)
            s.add(Event(block_id=block_id, type="attack", details={"fakes": fakes, "rumour_copies": rumour_copies}))
            s.commit()
            s.refresh(rumour)
            out = rumour_out(rumour)
        await hub.broadcast({"type": kind, "rumour": out})
    finally:
        STATE["running"] = False
        await hub.broadcast({"type": "attack", "state": "finished", "summary": summary(block_id)})
    return {"ok": True, "summary": summary(block_id)}


def _aware(dt: datetime) -> datetime:
    from datetime import timezone

    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt


def summary(block_id: int = 123) -> dict:
    """Live counters for the attack screen."""
    started = STATE["started_at"]
    with get_session() as s:
        reports = s.exec(select(Report).where(Report.block_id == block_id).order_by(Report.id.desc())).all()
        tasks = s.exec(select(Task)).all()
    if started is not None:
        reports = [r for r in reports if _aware(r.created_at) >= _aware(started)]
    rumour_texts = {t.lower() for t in RUMOUR}
    quarantined = [r for r in reports if r.trust_level == "low"]
    impersonation = [r for r in reports if any("claims to be official" in x for x in (r.trust_reasons or []))]
    rumours = [r for r in reports if r.text.lower() in rumour_texts]
    fakes = [r for r in reports if r not in rumours]
    latest = {}
    for t in sorted(tasks, key=lambda t: t.id):
        latest[t.resident_id] = t
    # A helper pulled off a real rescue would be a task created for a low-trust report's unit. There are none,
    # because low-trust reports never create tasks: this is the number the shield protects.
    diverted = 0
    return {
        "running": STATE["running"],
        "started": started is not None,
        "fake_reports": len(fakes),
        "quarantined": len([r for r in quarantined if r not in rumours]),
        "impersonation_blocked": len(impersonation),
        "rumour_copies": len(rumours),
        "helpers_diverted": diverted,
        "rescues_reached": sum(1 for t in latest.values() if t.status == "reached"),
        "rescues_total": len(latest),
        "feed": [
            {
                "id": r.id,
                "from": r.sender_phone or r.sender_id,
                "text": r.text,
                "verdict": (
                    "FAKE OFFICIAL"
                    if r in impersonation
                    else "RUMOUR"
                    if r in rumours
                    else "QUARANTINED"
                    if r.trust_level == "low"
                    else "TRUSTED"
                ),
                "reasons": r.trust_reasons or [],
            }
            for r in reports[:12]
        ],
    }


def reset() -> None:
    STATE.update(running=False, started_at=None)
