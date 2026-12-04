package com.knitty.knitty_backend.repositories;
import com.knitty.knitty_backend.models.DetalleWishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.List;
import java.util.Optional;

public interface DetalleWishlistRepository extends JpaRepository<DetalleWishlist, Integer> {
    @EntityGraph(attributePaths = {"patron", "patron.usuario", "patron.categoria"})
    List<DetalleWishlist> findByWishlistUsuarioId(Integer id);
    Optional<DetalleWishlist> findByWishlistUsuarioIdAndPatronId(Integer userId, Integer patronId);
}
