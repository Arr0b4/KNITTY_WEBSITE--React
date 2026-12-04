package com.knitty.knitty_backend.services;

import com.knitty.knitty_backend.models.*;
import com.knitty.knitty_backend.repositories.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PatternPlatformService {
    private final PatronRepository patrones;
    private final UsuarioRepository usuarios;
    private final CategoriaRepository categorias;
    private final WishlistRepository wishlists;
    private final DetalleWishlistRepository detalles;

    public PatternPlatformService(PatronRepository patrones, UsuarioRepository usuarios,
            CategoriaRepository categorias, WishlistRepository wishlists, DetalleWishlistRepository detalles) {
        this.patrones = patrones;
        this.usuarios = usuarios;
        this.categorias = categorias;
        this.wishlists = wishlists;
        this.detalles = detalles;
    }

    @Transactional(readOnly = true)
    public List<Patron> listar() { return patrones.findAll(); }

    @Transactional(readOnly = true)
    public Patron patron(Integer id) { return patrones.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Patrón no encontrado")); }

    @Transactional(readOnly = true)
    public List<Patron> delUsuario(Integer id) { return patrones.findByUsuarioId(id); }

    @Transactional
    public Patron publicar(Integer usuarioId, String nombre, String descripcion, Integer categoriaId,
            String imagen, String guia) {
        Categoria categoria = categorias.findById(categoriaId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoría inválida"));
        if (!List.of("Clothes", "Complements", "Home", "Plushies").contains(categoria.getNombre()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoría no permitida");
        Usuario autor = usuarios.findById(usuarioId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
        Patron patron = new Patron();
        patron.setUsuario(autor);
        patron.setCategoria(categoria);
        patron.setNombre(nombre.trim());
        patron.setDescripcion(descripcion == null ? "" : descripcion.trim());
        patron.setImagenUrl(imagen);
        patron.setArchivoPdf(guia);
        patron.setPrecio(BigDecimal.ZERO);
        patron.setNivelDificultad("principiante");
        patron.setDisponible(true);
        return patrones.save(patron);
    }

    /**
     * Hide a published pattern without removing records that may refer to it
     * (favorites, reviews or historic orders). Only the author may do this.
     */
    @Transactional
    public void eliminarPublicacion(Integer usuarioId, Integer patronId) {
        Patron patron = patron(patronId);
        if (!patron.getUsuario().getId().equals(usuarioId))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Solo puedes borrar tus propios patrones");
        if (!Boolean.TRUE.equals(patron.getDisponible()))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Patrón no encontrado");
        patron.setDisponible(false);
        patrones.save(patron);
    }

    @Transactional(readOnly = true)
    public List<Patron> favoritos(Integer userId) {
        return detalles.findByWishlistUsuarioId(userId).stream().map(DetalleWishlist::getPatron)
            .filter(p -> Boolean.TRUE.equals(p.getDisponible()) && BigDecimal.ZERO.compareTo(p.getPrecio()) == 0).toList();
    }

    @Transactional
    public void guardarFavorito(Integer userId, Integer patronId) {
        if (detalles.findByWishlistUsuarioIdAndPatronId(userId, patronId).isPresent()) return;
        Usuario user = usuarios.findById(userId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
        Wishlist wishlist = wishlists.findByUsuarioId(userId).orElseGet(() -> {
            Wishlist w = new Wishlist();
            w.setUsuario(user);
            w.setFechaCreacion(LocalDateTime.now());
            return wishlists.save(w);
        });
        DetalleWishlist item = new DetalleWishlist();
        item.setWishlist(wishlist);
        item.setPatron(patron(patronId));
        item.setFechaAgregado(LocalDateTime.now());
        detalles.save(item);
    }

    @Transactional
    public void quitarFavorito(Integer userId, Integer patronId) {
        detalles.findByWishlistUsuarioIdAndPatronId(userId, patronId).ifPresent(detalles::delete);
    }
}
