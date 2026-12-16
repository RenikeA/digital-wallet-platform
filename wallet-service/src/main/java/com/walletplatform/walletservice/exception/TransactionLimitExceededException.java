package com.walletplatform.walletservice.exception;

public class TransactionLimitExceededException extends RuntimeException {
  public TransactionLimitExceededException(String message) {
    super(message);
  }
}
