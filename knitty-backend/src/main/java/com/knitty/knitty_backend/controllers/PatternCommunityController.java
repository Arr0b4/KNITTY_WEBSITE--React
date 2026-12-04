package com.knitty.knitty_backend.controllers;

import com.knitty.knitty_backend.models.Patron;
import com.knitty.knitty_backend.models.Usuario;
import com.knitty.knitty_backend.repositories.UsuarioRepository;
import com.knitty.knitty_backend.services.AuthService;
import com.knitty.knitty_backend.services.PatternPlatformService;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.FileSystemResource;
import java.nio.file.Path;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;

@RestController
@RequestMapping("/api/community")
public class PatternCommunityController {
    private final AuthService auth;
    private final PatternPlatformService patterns;
    private final UsuarioRepository usuarios;
    private final PatternMediaStorage storage;

    public PatternCommunityController(AuthService auth, PatternPlatformService patterns,
                                      UsuarioRepository usuarios, PatternMediaStorage storage) {
        this.auth = auth;
        this.patterns = patterns;
        this.usuarios = usuarios;
        this.storage = storage;
    }

    private Integer userId(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer "))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Inicia sesión");
        return auth.perfil(authorization.substring(7)).id();
    }

    public record PublicProfile(Integer id, String nickname, String bio, List<PatronController.Vista> patrones) {}

    @GetMapping("/profiles/{id}")
    public PublicProfile profile(@PathVariable Integer id) {
        Usuario u = usuarios.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil no encontrado"));
        return new PublicProfile(u.getId(), u.getNombre(), u.getBiografia(),
            patterns.delUsuario(id).stream().filter(p -> Boolean.TRUE.equals(p.getDisponible()) && java.math.BigDecimal.ZERO.compareTo(p.getPrecio()) == 0)
                .map(PatronController::vista).toList());
    }

    @GetMapping("/favorites")
    public List<PatronController.Vista> favorites(@RequestHeader(value="Authorization",required=false) String header) {
        return patterns.favoritos(userId(header)).stream().map(PatronController::vista).toList();
    }

    @PutMapping("/favorites/{id}")
    public ResponseEntity<Void> favorite(@RequestHeader(value="Authorization",required=false) String header,
                                         @PathVariable Integer id) {
        patterns.guardarFavorito(userId(header),id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/favorites/{id}")
    public ResponseEntity<Void> unfavorite(@RequestHeader(value="Authorization",required=false) String header,
                                           @PathVariable Integer id) {
        patterns.quitarFavorito(userId(header),id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value="/patterns", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PatronController.Vista> publish(
         @RequestHeader(value="Authorization",required=false) String header,
         @RequestParam @NotBlank String nombre,
         @RequestParam(defaultValue="") String descripcion,
         @RequestParam Integer categoriaId,
         @RequestParam MultipartFile imagen,
         @RequestParam(required=false) MultipartFile guia,
         @RequestParam(required=false) String guiaEnlace) throws IOException {
        Integer user = userId(header);
        if (nombre.isBlank() || nombre.length()>150 || descripcion.length()>3000)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Revisa el título y la descripción");
        if ((guia == null || guia.isEmpty()) == (guiaEnlace == null || guiaEnlace.isBlank()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Adjunta una guía o proporciona un enlace, pero no ambos");
        // Validate both files and links before writing the first file.
        storage.validateImage(imagen);
        if (guia != null && !guia.isEmpty()) storage.validateGuide(guia);
        else storage.validateLink(guiaEnlace);
        String imageUrl = storage.save(imagen, true);
        String guideUrl = guia != null && !guia.isEmpty() ? storage.save(guia, false) : guiaEnlace;
        return ResponseEntity.status(HttpStatus.CREATED).body(PatronController.vista(
            patterns.publicar(user, nombre, descripcion, categoriaId, imageUrl, guideUrl)));
    }
    @DeleteMapping("/patterns/{id}")
    public ResponseEntity<Void> deletePattern(
            @RequestHeader(value="Authorization",required=false) String header,
            @PathVariable Integer id) {
        patterns.eliminarPublicacion(userId(header), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> download(@PathVariable Integer id) {
        Patron patron = patterns.patron(id);
        if (!Boolean.TRUE.equals(patron.getDisponible()))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Guide not available");
        String url=patron.getArchivoPdf();
        if (url == null || (!url.startsWith("/patterns/") && !url.startsWith("/uploads/")) || url.contains(".."))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"This guide is an external link");
        Resource file = url.startsWith("/patterns/")
            ? new ClassPathResource("static"+url)
            : new FileSystemResource(storage.directory().resolve(url.substring("/uploads/".length())));
        if (!file.exists()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Guide not available");
        String ext=url.substring(url.lastIndexOf('.')).toLowerCase(java.util.Locale.ROOT);
        String mime=switch(ext) {
            case ".pdf" -> "application/pdf";
            case ".png" -> "image/png";
            case ".webp" -> "image/webp";
            case ".jpg", ".jpeg" -> "image/jpeg";
            default -> "application/octet-stream";
        };
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION,
            "attachment; filename=knitty-pattern-"+id+ext).header("Content-Type",mime).body(file);
    }

}
