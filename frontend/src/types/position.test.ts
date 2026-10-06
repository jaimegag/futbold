import { POSITIONS } from './player';
import { POSITION_GROUP } from '@/features/roster/PositionBadge';

// Byte-for-byte identical to the EXPECTED list asserted by 70-01's backend
// PositionTest.java, so the two guards cannot disagree on the canonical vocabulary.
const EXPECTED = ['GK', 'LB', 'LCB', 'CB', 'RCB', 'RB', 'CDM', 'LM', 'CM', 'RM', 'LCM', 'CAM', 'RCM', 'LW', 'ST', 'RW'];

describe('position vocabulary drift guard', () => {
  it('PositionBadge POSITION_GROUP covers every POSITIONS code', () => {
    for (const pos of POSITIONS) {
      expect(POSITION_GROUP).toHaveProperty(pos);
    }
  });

  it('POSITIONS equals the canonical 16-code vocabulary shared with the backend guard', () => {
    expect([...POSITIONS]).toEqual(EXPECTED);
  });

  it('POSITIONS includes the winger codes LW and RW', () => {
    expect(POSITIONS).toContain('LW');
    expect(POSITIONS).toContain('RW');
  });

  it('POSITIONS includes the advanced midfield codes LCM and RCM', () => {
    expect(POSITIONS).toContain('LCM');
    expect(POSITIONS).toContain('RCM');
  });

  it('LW and RW are forwards; LM and RM stay midfield (D-116-09)', () => {
    expect(POSITION_GROUP.LW).toBe('fwd');
    expect(POSITION_GROUP.RW).toBe('fwd');
    expect(POSITION_GROUP.ST).toBe('fwd');
    expect(POSITION_GROUP.LM).toBe('mid');
    expect(POSITION_GROUP.RM).toBe('mid');
  });
});
