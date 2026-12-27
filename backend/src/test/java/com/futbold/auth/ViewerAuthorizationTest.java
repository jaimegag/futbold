package com.futbold.auth;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.futbold.config.SecurityConfig;
import com.futbold.playerview.PlayerAccessTokenRepository;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

/**
 * Verifies method/role authorization rules in the REAL SecurityConfig
 * (not the permit-all TestSecurityConfig used by Testcontainers ITs).
 *
 * Uses @WebMvcTest slice so no Postgres / Testcontainers are needed.
 * AuthController is the controller under test (for /me role assertions).
 * For the write-blocking assertions we hit paths like /api/players and
 * /api/import/parse — these routes have no controller wired in the slice,
 * so they return 403 (if security blocks) or 404 (if security passes through).
 * We assert "is 403" or "is not 403" rather than an exact 2xx status so that
 * the authorization decision is isolated from controller wiring.
 *
 * Profile handling: @WebMvcTest does NOT activate the "it" profile, so
 * TestSecurityConfig (@Profile("it")) is inactive and SecurityConfig
 * (@Profile("!it")) is active. We import SecurityConfig explicitly to ensure
 * it is loaded into the slice context.
 */
@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, LoginThrottle.class})
@ActiveProfiles("authz-test")
@TestPropertySource(properties = {
    "manager.username=admin",
    "manager.password=admin",
    "viewer.username=viewer",
    "viewer.password=viewer",
    "app.allowed-origin=http://localhost:5173"
})
class ViewerAuthorizationTest {

    @Autowired
    private MockMvc mockMvc;

    /**
     * AuthController depends on AuthenticationManager for /login.
     * In the @WebMvcTest slice, the SecurityConfig-provided authenticationManager
     * bean requires AuthenticationConfiguration which isn't fully wired in the
     * slice. We mock it here so the AuthController bean can be created; the
     * authorization tests don't invoke /login, they use @WithMockUser instead.
     */
    @MockitoBean
    private AuthenticationManager authenticationManager;

    /**
     * WebConfig (a WebMvcConfigurer) autowires PlayerViewInterceptor, which
     * requires PlayerAccessTokenRepository (a JPA repository not available in
     * the web slice). Mock it so the interceptor and WebConfig can initialize.
     */
    @MockitoBean
    private PlayerAccessTokenRepository playerAccessTokenRepository;

    // ------------------------------------------------------------------ //
    //  Write-blocking: VIEWER must get 403 on POST/PATCH/DELETE           //
    // ------------------------------------------------------------------ //

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER POST /api/players -> 403")
    void viewerPostPlayers_returns403() throws Exception {
        mockMvc.perform(post("/api/players")
                .contentType("application/json")
                .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER PATCH /api/players/1/deactivate -> 403")
    void viewerPatchDeactivate_returns403() throws Exception {
        mockMvc.perform(patch("/api/players/1/deactivate"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER DELETE /api/players/1 -> 403")
    void viewerDeletePlayer_returns403() throws Exception {
        mockMvc.perform(delete("/api/players/1"))
                .andExpect(status().isForbidden());
    }

    // ------------------------------------------------------------------ //
    //  Tournament bracket external-match writes: VIEWER must get 403     //
    // ------------------------------------------------------------------ //

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER POST /api/tournaments/1/bracket/external -> 403")
    void viewerPostExternalMatch_returns403() throws Exception {
        mockMvc.perform(post("/api/tournaments/1/bracket/external")
                .contentType("application/json")
                .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER PUT /api/tournaments/1/bracket/external/1 -> 403")
    void viewerPutExternalMatch_returns403() throws Exception {
        mockMvc.perform(put("/api/tournaments/1/bracket/external/1")
                .contentType("application/json")
                .content("{}"))
                .andExpect(status().isForbidden());
    }

    // ------------------------------------------------------------------ //
    //  Import is MANAGER-only (D-02): VIEWER must get 403                //
    // ------------------------------------------------------------------ //

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER POST /api/import/parse -> 403")
    void viewerPostImportParse_returns403() throws Exception {
        mockMvc.perform(post("/api/import/parse")
                .contentType("application/json")
                .content("{}"))
                .andExpect(status().isForbidden());
    }

    // ------------------------------------------------------------------ //
    //  Read access: VIEWER must NOT get 403 on GET /api/**               //
    // ------------------------------------------------------------------ //

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER GET /api/players -> not 403 (read access permitted)")
    void viewerGetPlayers_notForbidden() throws Exception {
        // 200 or 404 is fine — either means security allowed the request through.
        // 403 would mean authorization blocked it.
        mockMvc.perform(get("/api/players"))
                .andExpect(status().is(not(403)));
    }

    // ------------------------------------------------------------------ //
    //  MANAGER passes through (not blocked at security layer)            //
    // ------------------------------------------------------------------ //

    @Test
    @WithMockUser(roles = "MANAGER")
    @DisplayName("MANAGER POST /api/players -> not 403")
    void managerPostPlayers_notForbidden() throws Exception {
        mockMvc.perform(post("/api/players")
                .contentType("application/json")
                .content("{}"))
                .andExpect(status().is(not(403)));
    }

    @Test
    @WithMockUser(roles = "MANAGER")
    @DisplayName("MANAGER POST /api/import/parse -> not 403")
    void managerPostImportParse_notForbidden() throws Exception {
        mockMvc.perform(post("/api/import/parse")
                .contentType("application/json")
                .content("{}"))
                .andExpect(status().is(not(403)));
    }

    // ------------------------------------------------------------------ //
    //  /api/auth/me role field                                            //
    // ------------------------------------------------------------------ //

    @Test
    @WithMockUser(username = "admin", roles = "MANAGER")
    @DisplayName("GET /api/auth/me as MANAGER returns role MANAGER")
    void meAsManager_returnsRoleManager() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("MANAGER"))
                .andExpect(jsonPath("$.username").value("admin"));
    }

    @Test
    @WithMockUser(username = "viewer", roles = "VIEWER")
    @DisplayName("GET /api/auth/me as VIEWER returns role VIEWER")
    void meAsViewer_returnsRoleViewer() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("VIEWER"))
                .andExpect(jsonPath("$.username").value("viewer"));
    }

    // ------------------------------------------------------------------ //
    //  D-09: Unauthenticated requests to protected routes must return 401 //
    // ------------------------------------------------------------------ //

    @Test
    @DisplayName("Unauthenticated GET /api/players -> 401")
    void unauthenticatedGet_returns401() throws Exception {
        // Without D-09 (authenticationEntryPoint = HttpStatusEntryPoint(UNAUTHORIZED))
        // this would return 403 (Spring's Http403ForbiddenEntryPoint default).
        // After the fix, unauthenticated requests to .authenticated() routes return 401.
        mockMvc.perform(get("/api/players"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER POST /api/players -> still 403 after entry-point change")
    void viewerWrite_stillForbidden() throws Exception {
        // Regression guard: the authenticationEntryPoint change must NOT affect the
        // AccessDeniedHandler path. An authenticated VIEWER hitting a MANAGER-only route
        // must still receive 403 (authenticated-but-forbidden), never 401.
        mockMvc.perform(post("/api/players")
                .contentType("application/json")
                .content("{}"))
                .andExpect(status().isForbidden());
    }

    // ------------------------------------------------------------------ //
    //  Public endpoints remain accessible without authentication          //
    // ------------------------------------------------------------------ //

    @Test
    @DisplayName("GET /api/auth/me unauthenticated -> 401 (public endpoint, no session)")
    void meUnauthenticated_returns401() throws Exception {
        // /api/auth/me is permitAll at the security layer but AuthController
        // itself guards the anonymous case with a 401. This test verifies
        // the endpoint is reachable (not blocked by security) and the
        // controller's own guard fires.
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    // ------------------------------------------------------------------ //
    //  98-01 T-98-01: new manager tournaments route must NOT be reachable  //
    //  anonymously — the plural /api/players/** prefix is .authenticated() //
    //  while the adjacent singular /api/player/** prefix is permitAll.     //
    //  Testcontainers ITs run under the permit-all TestSecurityConfig and  //
    //  cannot prove this; only this real-SecurityConfig slice can.        //
    // ------------------------------------------------------------------ //

    @Test
    @DisplayName("Unauthenticated GET /api/players/1/view/tournaments -> 401")
    void unauthenticatedGetManagerTournaments_returns401() throws Exception {
        mockMvc.perform(get("/api/players/1/view/tournaments"))
                .andExpect(status().isUnauthorized());
    }

    // ------------------------------------------------------------------ //
    //  142 CR-01: numeric token-management routes are MANAGER-only; the   //
    //  UUID-token player routes stay public. The Testcontainers ITs run   //
    //  under permit-all TestSecurityConfig and cannot observe this.       //
    // ------------------------------------------------------------------ //

    @Test
    @DisplayName("Unauthenticated POST and GET /api/player/{id}/token -> 401")
    void unauthenticatedTokenManagement_returns401() throws Exception {
        mockMvc.perform(post("/api/player/1/token"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/player/1/token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "VIEWER")
    @DisplayName("VIEWER POST and GET /api/player/{id}/token -> 403")
    void viewerTokenManagement_returns403() throws Exception {
        mockMvc.perform(post("/api/player/1/token"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/player/1/token"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "MANAGER")
    @DisplayName("MANAGER POST and GET /api/player/{id}/token -> not 401/403")
    void managerTokenManagement_passesSecurity() throws Exception {
        // No PlayerViewController in the slice, so the request reaches the (absent)
        // handler: 404 means security let it through.
        mockMvc.perform(post("/api/player/1/token"))
                .andExpect(status().is(not(anyOf(is(401), is(403)))));
        mockMvc.perform(get("/api/player/1/token"))
                .andExpect(status().is(not(anyOf(is(401), is(403)))));
    }

    @Test
    @DisplayName("Unauthenticated UUID-token player routes stay public (reach the token interceptor)")
    void unauthenticatedUuidTokenRoutes_stayPublic() throws Exception {
        // The mocked token repository finds nothing, so PlayerViewInterceptor answers 401
        // INVALID_TOKEN with a JSON body. Spring Security's own 401 has an empty body, so
        // the error field proves the request got past the security layer.
        String uuid = "123e4567-e89b-12d3-a456-426614174000";
        mockMvc.perform(get("/api/player/" + uuid + "/stats"))
                .andExpect(jsonPath("$.error").value("INVALID_TOKEN"));
        mockMvc.perform(get("/api/player/" + uuid + "/tournaments/1/top-performers"))
                .andExpect(jsonPath("$.error").value("INVALID_TOKEN"));
    }
}
