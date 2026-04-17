package com.futbold.storage;

import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.lang.reflect.Method;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Verifies StorageService interface contract: package, method signature, and return type.
 * This is a compile-time + reflection check — no implementation needed.
 */
class StorageServiceContractTest {

    @Test
    void storageService_isAnInterface() {
        assertThat(StorageService.class.isInterface()).isTrue();
    }

    @Test
    void storageService_hasStoreMethod_withCorrectSignature() throws NoSuchMethodException {
        Method storeMethod = StorageService.class.getMethod(
            "store", String.class, InputStream.class, long.class, String.class);

        assertThat(storeMethod.getReturnType()).isEqualTo(String.class);
    }

    @Test
    void storageService_hasNoAnnotations() {
        assertThat(StorageService.class.getDeclaredAnnotations()).isEmpty();
    }
}
