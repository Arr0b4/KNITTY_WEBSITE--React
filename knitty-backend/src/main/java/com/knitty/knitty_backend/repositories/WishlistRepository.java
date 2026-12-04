package com.knitty.knitty_backend.repositories;
import com.knitty.knitty_backend.models.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface WishlistRepository extends JpaRepository<Wishlist, Integer> {
    Optional<Wishlist> findByUsuarioId(Integer id);
}
