package service;

import com.walletplatform.domain.EntryType;
import com.walletplatform.domain.LedgerEntry;
import com.walletplatform.domain.Wallet;
import com.walletplatform.repository.LedgerEntryRepository;
import com.walletplatform.walletservice.exception.TransactionLimitExceededException;
import com.walletplatform.walletservice.service.LimitChecker;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LimitCheckerTest {

    @Mock private LedgerEntryRepository ledgerEntryRepository;

    private LimitChecker checker() {
        return new LimitChecker(ledgerEntryRepository, new BigDecimal("100000"), new BigDecimal("300000"));
    }

    private Wallet wallet() {
        return Wallet.builder().id(UUID.randomUUID()).build();
    }

    @Test
    void check_whenAmountIsOverPerTransactionLimit_throws() {
        assertThrows(TransactionLimitExceededException.class,
                () -> checker().check(wallet(), new BigDecimal("100000.01")));
        verifyNoInteractions(ledgerEntryRepository);
    }

    @Test
    void check_whenDailyTotalWouldPassTheLimit_throws() {
        LedgerEntry earlier = LedgerEntry.builder()
                .entryType(EntryType.DEBIT)
                .amount(new BigDecimal("250000"))
                .build();
        when(ledgerEntryRepository.findAll(any(Specification.class))).thenReturn(List.of(earlier));

        assertThrows(TransactionLimitExceededException.class,
                () -> checker().check(wallet(), new BigDecimal("60000")));
    }

    @Test
    void check_whenWithinBothLimits_passes() {
        when(ledgerEntryRepository.findAll(any(Specification.class))).thenReturn(List.of());

        assertDoesNotThrow(() -> checker().check(wallet(), new BigDecimal("50000")));
    }
}