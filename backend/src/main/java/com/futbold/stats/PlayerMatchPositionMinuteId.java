package com.futbold.stats;

import java.io.Serializable;
import java.util.Objects;

public class PlayerMatchPositionMinuteId implements Serializable {

    private Long stat;
    private String position;

    public PlayerMatchPositionMinuteId() {}

    public PlayerMatchPositionMinuteId(Long stat, String position) {
        this.stat = stat;
        this.position = position;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof PlayerMatchPositionMinuteId)) return false;
        PlayerMatchPositionMinuteId that = (PlayerMatchPositionMinuteId) o;
        return Objects.equals(stat, that.stat) && Objects.equals(position, that.position);
    }

    @Override
    public int hashCode() {
        return Objects.hash(stat, position);
    }
}
