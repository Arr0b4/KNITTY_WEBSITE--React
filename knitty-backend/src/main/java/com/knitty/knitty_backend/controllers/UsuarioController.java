package com.knitty.knitty_backend.controllers;

import com.knitty.knitty_backend.services.UsuarioService;
import org.springframework.stereotype.Controller;


@Controller
public class UsuarioController {
    private final UsuarioService service;
    public UsuarioController(UsuarioService service) { this.service = service; }
}
