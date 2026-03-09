package com.futbold.playerview;

import com.futbold.player.Player;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PlayerViewInterceptorTest {

    @Mock
    private PlayerAccessTokenRepository tokenRepository;

    @Mock
    private HttpServletRequest request;

    @Mock
    private HttpServletResponse response;

    private PlayerViewInterceptor interceptor;
    private StringWriter responseBody;

    @BeforeEach
    void setUp() throws Exception {
        interceptor = new PlayerViewInterceptor(tokenRepository);
        responseBody = new StringWriter();
        lenient().when(response.getWriter()).thenReturn(new PrintWriter(responseBody));
    }

    @Test
    void validToken_allowsRequest() throws Exception {
        UUID uuid = UUID.randomUUID();
        Player player = new Player();
        player.setId(1L);
        player.setName("Alice");

        PlayerAccessToken token = PlayerAccessToken.builder()
                .token(uuid)
                .player(player)
                .expiresAt(LocalDateTime.now().plusDays(1))
                .build();

        when(request.getRequestURI()).thenReturn("/api/player/" + uuid + "/stats");
        when(tokenRepository.findByToken(uuid)).thenReturn(Optional.of(token));

        boolean result = interceptor.preHandle(request, response, new Object());

        assertThat(result).isTrue();
        ArgumentCaptor<String> attrNameCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<Object> attrValueCaptor = ArgumentCaptor.forClass(Object.class);
        verify(request).setAttribute(attrNameCaptor.capture(), attrValueCaptor.capture());
        assertThat(attrNameCaptor.getValue()).isEqualTo("resolvedPlayer");
        assertThat(attrValueCaptor.getValue()).isSameAs(player);
    }

    @Test
    void expiredToken_returns401WithExpiredCode() throws Exception {
        UUID uuid = UUID.randomUUID();
        Player player = new Player();
        player.setId(1L);

        PlayerAccessToken token = PlayerAccessToken.builder()
                .token(uuid)
                .player(player)
                .expiresAt(LocalDateTime.now().minusDays(1))
                .build();

        when(request.getRequestURI()).thenReturn("/api/player/" + uuid + "/stats");
        when(tokenRepository.findByToken(uuid)).thenReturn(Optional.of(token));

        boolean result = interceptor.preHandle(request, response, new Object());

        assertThat(result).isFalse();
        verify(response).setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        assertThat(responseBody.toString()).contains("EXPIRED");
    }

    @Test
    void unknownToken_returns401Generic() throws Exception {
        UUID uuid = UUID.randomUUID();

        when(request.getRequestURI()).thenReturn("/api/player/" + uuid + "/stats");
        when(tokenRepository.findByToken(uuid)).thenReturn(Optional.empty());

        boolean result = interceptor.preHandle(request, response, new Object());

        assertThat(result).isFalse();
        verify(response).setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        assertThat(responseBody.toString()).contains("INVALID_TOKEN");
        verify(tokenRepository).findByToken(uuid);
    }

    @Test
    void malformedUuid_returns401Generic() throws Exception {
        when(request.getRequestURI()).thenReturn("/api/player/not-a-uuid/stats");

        boolean result = interceptor.preHandle(request, response, new Object());

        assertThat(result).isFalse();
        verify(response).setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        assertThat(responseBody.toString()).contains("INVALID_TOKEN");
        verify(tokenRepository, never()).findByToken(any());
    }
}
