package com.knitty.knitty_backend.controllers;

import com.knitty.knitty_backend.models.Patron;
import com.knitty.knitty_backend.services.PatternPlatformService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/patrones")
public class PatronController {
    private final PatternPlatformService service;
    public PatronController(PatternPlatformService service) { this.service = service; }

    public record Vista(Integer id, String nombre, String descripcion, String imagenUrl,
                        String guiaUrl, Integer idCategoria, String categoria,
                        Integer autorId, String autor, boolean disponible) {}

    public static Vista vista(Patron p) {
        return new Vista(p.getId(), p.getNombre(), p.getDescripcion(), p.getImagenUrl(),
                p.getArchivoPdf(), p.getCategoria().getId(), p.getCategoria().getNombre(),
                p.getUsuario().getId(), p.getUsuario().getNombre(), Boolean.TRUE.equals(p.getDisponible()));
    }

    @GetMapping
    public List<Vista> listar() {
        return service.listar().stream().filter(p -> Boolean.TRUE.equals(p.getDisponible()) && java.math.BigDecimal.ZERO.compareTo(p.getPrecio()) == 0)
            .filter(p -> List.of("Clothes", "Complements", "Home", "Plushies").contains(p.getCategoria().getNombre()))
            .map(PatronController::vista).toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vista> obtener(@PathVariable Integer id) {
        var p = service.patron(id);
        return Boolean.TRUE.equals(p.getDisponible()) && java.math.BigDecimal.ZERO.compareTo(p.getPrecio()) == 0 ? ResponseEntity.ok(vista(p)) : ResponseEntity.notFound().build();
    }
}
