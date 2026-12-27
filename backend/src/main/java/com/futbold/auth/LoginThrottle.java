package com.futbold.auth;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * In-memory count of login attempts per client address. An address with 5 attempts is refused
 * until its entry expires. The counts are lost on a restart.
 */
@Component
public class LoginThrottle {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration WINDOW = Duration.ofMinutes(15);

    private final Clock clock;
    private final Map<String, Entry> entries = new HashMap<>();

    public LoginThrottle() {
        this(Clock.systemUTC());
    }

    LoginThrottle(Clock clock) {
        this.clock = clock;
    }

    /** Counts an attempt before the password is checked. False means refused; nothing changes. */
    public synchronized boolean tryAcquire(String address) {
        Instant now = clock.instant();
        entries.values().removeIf(entry -> !entry.expiry().isAfter(now));
        String key = key(address);
        Entry entry = entries.get(key);
        if (entry == null) {
            entries.put(key, new Entry(1, now.plus(WINDOW)));
            return true;
        }
        if (entry.attempts() >= MAX_ATTEMPTS) {
            return false;
        }
        entries.put(key, new Entry(entry.attempts() + 1, entry.expiry()));
        return true;
    }

    /** The attempt already counted by tryAcquire failed: the window restarts from now. */
    public synchronized void recordFailure(String address) {
        Instant expiry = clock.instant().plus(WINDOW);
        entries.merge(key(address), new Entry(1, expiry),
            (old, fresh) -> new Entry(old.attempts(), expiry));
    }

    /** Forgets the address. */
    public synchronized void clear(String address) {
        entries.remove(key(address));
    }

    /** Takes back one attempt, leaving the expiry as it is. */
    public synchronized void release(String address) {
        entries.computeIfPresent(key(address), (key, entry) ->
            entry.attempts() <= 1 ? null : new Entry(entry.attempts() - 1, entry.expiry()));
    }

    /** An IPv4 address is used whole, an IPv6 address by its /64. */
    private static String key(String address) {
        if (address.indexOf(':') < 0) {
            return address;
        }
        try {
            // The brackets force a literal parse, so no name is ever looked up.
            byte[] bytes = InetAddress.getByName("[" + address + "]").getAddress();
            if (bytes.length == 4) {
                return InetAddress.getByAddress(bytes).getHostAddress();
            }
            return HexFormat.of().formatHex(bytes, 0, 8);
        } catch (UnknownHostException e) {
            return address;
        }
    }

    private record Entry(int attempts, Instant expiry) {}
}
