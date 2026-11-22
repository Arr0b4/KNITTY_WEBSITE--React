package com.knitty.knitty_backend.controllers;

import com.knitty.knitty_backend.services.PedidoService;
import org.springframework.stereotype.Controller;


@Controller
public class PedidoController {
    private final PedidoService service;
    public PedidoController(PedidoService service) { this.service = service; }
}
