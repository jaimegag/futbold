import { POSITIONS } from './player';
import { POSITION_GROUP } from '@/features/roster/PositionBadge';

// Byte-for-byte identical to the EXPECTED list asserted by 70-01's backend
// PositionTest.java, so the two guards cannot disagree on the canonical vocabulary.
const EXPECTED = ['GK', 'CB', 'LCB', 'RCB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'];

describe('position vocabulary drift guard', () => {
  it('PositionBadge POSITION_GROUP covers every POSITIONS code', () => {
    for (const pos of POSITIONS) {
      expect(POSITION_GROUP).toHaveProperty(pos);
    }
  });

  it('POSITIONS equals the canonical 14-code vocabulary shared with the backend guard', () => {
    expect([...POSITIONS]).toEqual(EXPECTED);
  });

  it('POSITIONS includes the new wing-back codes LWB and RWB', () => {
    expect(POSITIONS).toContain('LWB');
    expect(POSITIONS).toContain('RWB');
  });
});
