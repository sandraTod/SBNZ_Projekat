package com.sbnz.model;

public enum DishIntensity {
    LOW(0),
    MEDIUM(1),
    HIGH(2);

    private final int level;

    DishIntensity(int level) {
        this.level = level;

    }

    public int getLevel() {
        return level;
    }
}
