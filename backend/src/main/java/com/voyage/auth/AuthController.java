package com.voyage.auth;

import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    public static final String SESSION_USER_ID = "userId";
    private final AuthService authService;

    public AuthController(AuthService authService) { this.authService = authService; }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    UserResponse register(@Valid @RequestBody AuthRequest request, HttpServletRequest httpRequest) {
        UserResponse user = authService.register(request);
        startSession(httpRequest, user);
        return user;
    }

    @PostMapping("/login")
    UserResponse login(@Valid @RequestBody AuthRequest request, HttpServletRequest httpRequest) {
        UserResponse user = authService.login(request);
        startSession(httpRequest, user);
        return user;
    }

    @GetMapping("/me")
    UserResponse me(HttpSession session) { return authService.getUser(requireUserId(session)); }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
    }

    public static Long requireUserId(HttpSession session) {
        Object id = session.getAttribute(SESSION_USER_ID);
        if (!(id instanceof Long)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in.");
        return (Long) id;
    }

    private void startSession(HttpServletRequest request, UserResponse user) {
        HttpSession previous = request.getSession(false);
        if (previous != null) previous.invalidate();
        request.getSession(true).setAttribute(SESSION_USER_ID, user.id());
    }
}
