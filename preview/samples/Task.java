package com.example.tasks;

import java.util.List;

/** One unit of work. */
public final class Task<T> implements Runnable {
    private static final int LIMIT = 0xFF;
    private final List<String> tags;

    public Task(List<String> tags) {
        this.tags = tags;
    }

    @Override
    public void run() {
        for (String tag : tags) {
            if (tag == null || tag.length() > LIMIT) continue;
            System.out.println("tag:\t" + tag);
        }
    }
}
