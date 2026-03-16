package com.futbold.csvimport;

import com.futbold.match.Match;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "import_log")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ImportLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "imported_at", nullable = false)
    private Instant importedAt;

    @Column(nullable = false)
    private String filename;

    @Column(name = "row_count", nullable = false)
    private int rowCount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id")
    private Match match;  // nullable — set NULL on delete via DB constraint
}
