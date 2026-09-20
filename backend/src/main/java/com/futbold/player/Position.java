package com.futbold.player;

// D-99-01/D-99-03: pitch order — y descending (back line banded into one row), then x ascending.
// Not taste: re-derived against the live PITCH coordinates in PositionBreakdownTable.tsx; the naive
// strict-y rule does not reproduce this order (see 99-CONTEXT.md D-99-03). Banding the back line is
// a judgment call, recorded here so it is not re-litigated. Declaration order IS ordinal order,
// which is what enum-ordinal `.sorted()` call sites (e.g. PlayerViewService) consume.
public enum Position {
    GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST
}
