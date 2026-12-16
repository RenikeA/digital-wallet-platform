package com.walletplatform.walletservice.service;

import com.walletplatform.domain.EntryType;
import com.walletplatform.domain.LedgerEntry;
import com.walletplatform.domain.Wallet;
import com.walletplatform.repository.LedgerEntryRepository;
import com.walletplatform.walletservice.exception.TransactionLimitExceededException;
import com.walletplatform.walletservice.specifications.LedgerEntrySpecifications;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class LimitChecker {

    private final LedgerEntryRepository ledgerEntryRepository;
    private final BigDecimal perTransaction;
    private final BigDecimal daily;


    public LimitChecker(LedgerEntryRepository ledgerEntryRepository,
                        @Value("${wallet.limits.per-transaction}") BigDecimal perTransaction,
                        @Value("${wallet.limits.daily}") BigDecimal daily) {
        this.ledgerEntryRepository = ledgerEntryRepository;
        this.perTransaction = perTransaction;
        this.daily = daily;
    }

    public void check(Wallet wallet, BigDecimal amount) {
        if (amount.compareTo(perTransaction) > 0) {
            throw new TransactionLimitExceededException(
                    "Amount is over the per-transaction limit of " + perTransaction.toPlainString());
        }

        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        Specification<LedgerEntry> moneyOutToday = LedgerEntrySpecifications.forWallet(wallet.getId())
                .and(LedgerEntrySpecifications.hasType(EntryType.DEBIT))
                .and(LedgerEntrySpecifications.createdFrom(startOfDay));

        BigDecimal spentToday = ledgerEntryRepository.findAll(moneyOutToday).stream()
                .map(LedgerEntry::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (spentToday.add(amount).compareTo(daily) > 0) {
            throw new TransactionLimitExceededException(
                    "This would pass your daily limit of " + daily.toPlainString()
                            + ". Already sent or withdrawn today: " + spentToday.toPlainString());
        }
    }
}