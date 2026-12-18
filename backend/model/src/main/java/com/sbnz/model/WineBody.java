package com.sbnz.model;

public enum WineBody {
    LIGHT(0),
    MEDIUM(1),
    FULL(2);

    private final int level;


    WineBody(int level) {
        this.level = level;

    }

    public int getLevel() {
        return level;
    }
}
