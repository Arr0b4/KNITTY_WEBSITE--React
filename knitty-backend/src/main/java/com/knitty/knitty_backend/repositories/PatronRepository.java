package com.knitty.knitty_backend.repositories;

import com.knitty.knitty_backend.models.Patron;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.List;
import java.util.Optional;

public interface PatronRepository extends JpaRepository<Patron, Integer> {
    @Override
    @EntityGraph(attributePaths = {"categoria", "usuario"})
    List<Patron> findAll();
    boolean existsByArchivoPdf(String archivoPdf);

    @EntityGraph(attributePaths = {"categoria", "usuario"})
    Optional<Patron> findByArchivoPdf(String archivoPdf);
    @EntityGraph(attributePaths = {"categoria", "usuario"})
    List<Patron> findByUsuarioId(Integer usuarioId);

    @Override
    @EntityGraph(attributePaths = {"categoria", "usuario"})
    Optional<Patron> findById(Integer id);
}
