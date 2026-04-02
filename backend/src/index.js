/**
 * Blend Protocol JavaScript SDK
 * 
 * A JavaScript SDK for interacting with the Blend Protocol
 * on the Stellar blockchain using Soroban smart contracts.
 */

const { Contract, SorobanRpc, TransactionBuilder, Networks, BASE_FEE } = require('@stellar/stellar-sdk');

/**
 * Blend Protocol SDK Class
 */
class BlendProtocol {
  /**
   * Initialize the Blend Protocol SDK
   * @param {string} contractId - The contract ID
   * @param {string} rpcUrl - The RPC server URL
   * @param {string} networkPassphrase - The network passphrase
   */
  constructor(contractId, rpcUrl, networkPassphrase) {
    this.contractId = contractId;
    this.rpcUrl = rpcUrl;
    this.networkPassphrase = networkPassphrase;
    this.server = new SorobanRpc.Server(rpcUrl);
    this.contract = new Contract(contractId);
  }

  /**
   * Initialize the lending protocol
   * @param {string} adminPublicKey - The admin public key
   * @param {string} adminSecretKey - The admin secret key
   * @returns {Promise<string>} Transaction hash
   */
  async initialize(adminPublicKey, adminSecretKey) {
    const account = await this.server.getAccount(adminPublicKey);
    
    const transaction = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(this.contract.call("initialize", adminPublicKey))
      .setTimeout(30)
      .build();

    const preparedTx = await this.server.prepareTransaction(transaction);
    const signedTx = preparedTx.sign(adminSecretKey);
    const result = await this.server.sendTransaction(signedTx);

    return result.hash;
  }

  /**
   * Create a new lending pool
   * @param {string} adminSecretKey - The admin secret key
   * @param {string} tokenAddress - The token address
   * @param {string} poolType - The pool type ('fixed', 'variable', 'governance')
   * @param {number} collateralFactor - The collateral factor in basis points
   * @returns {Promise<string>} Transaction hash
   */
  async createPool(adminSecretKey, tokenAddress, poolType, collateralFactor) {
    const adminPublicKey = this.getPublicKey(adminSecretKey);
    const account = await this.server.getAccount(adminPublicKey);
    
    const poolTypeEnum = this.getPoolTypeEnum(poolType);
    
    const transaction = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(this.contract.call(
        "create_pool",
        tokenAddress,
        poolTypeEnum,
        collateralFactor
      ))
      .setTimeout(30)
      .build();

    const preparedTx = await this.server.prepareTransaction(transaction);
    const signedTx = preparedTx.sign(adminSecretKey);
    const result = await this.server.sendTransaction(signedTx);

    return result.hash;
  }

  /**
   * Supply tokens to a lending pool
   * @param {string} userSecretKey - The user secret key
   * @param {string} tokenAddress - The token address
   * @param {string} amount - The amount to supply
   * @returns {Promise<string>} Transaction hash
   */
  async supply(userSecretKey, tokenAddress, amount) {
    const userPublicKey = this.getPublicKey(userSecretKey);
    const account = await this.server.getAccount(userPublicKey);
    
    const transaction = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(this.contract.call(
        "supply",
        userPublicKey,
        tokenAddress,
        amount
      ))
      .setTimeout(30)
      .build();

    const preparedTx = await this.server.prepareTransaction(transaction);
    const signedTx = preparedTx.sign(userSecretKey);
    const result = await this.server.sendTransaction(signedTx);

    return result.hash;
  }

  /**
   * Borrow tokens from a lending pool
   * @param {string} userSecretKey - The user secret key
   * @param {string} tokenAddress - The token address
   * @param {string} amount - The amount to borrow
   * @returns {Promise<string>} Transaction hash
   */
  async borrow(userSecretKey, tokenAddress, amount) {
    const userPublicKey = this.getPublicKey(userSecretKey);
    const account = await this.server.getAccount(userPublicKey);
    
    const transaction = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(this.contract.call(
        "borrow",
        userPublicKey,
        tokenAddress,
        amount
      ))
      .setTimeout(30)
      .build();

    const preparedTx = await this.server.prepareTransaction(transaction);
    const signedTx = preparedTx.sign(userSecretKey);
    const result = await this.server.sendTransaction(signedTx);

    return result.hash;
  }

  /**
   * Withdraw supplied tokens
   * @param {string} userSecretKey - The user secret key
   * @param {string} tokenAddress - The token address
   * @param {string} amount - The amount to withdraw
   * @returns {Promise<string>} Transaction hash
   */
  async withdraw(userSecretKey, tokenAddress, amount) {
    const userPublicKey = this.getPublicKey(userSecretKey);
    const account = await this.server.getAccount(userPublicKey);
    
    const transaction = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(this.contract.call(
        "withdraw",
        userPublicKey,
        tokenAddress,
        amount
      ))
      .setTimeout(30)
      .build();

    const preparedTx = await this.server.prepareTransaction(transaction);
    const signedTx = preparedTx.sign(userSecretKey);
    const result = await this.server.sendTransaction(signedTx);

    return result.hash;
  }

  /**
   * Repay borrowed tokens
   * @param {string} userSecretKey - The user secret key
   * @param {string} tokenAddress - The token address
   * @param {string} amount - The amount to repay
   * @returns {Promise<string>} Transaction hash
   */
  async repay(userSecretKey, tokenAddress, amount) {
    const userPublicKey = this.getPublicKey(userSecretKey);
    const account = await this.server.getAccount(userPublicKey);
    
    const transaction = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.networkPassphrase,
    })
      .addOperation(this.contract.call(
        "repay",
        userPublicKey,
        tokenAddress,
        amount
      ))
      .setTimeout(30)
      .build();

    const preparedTx = await this.server.prepareTransaction(transaction);
    const signedTx = preparedTx.sign(userSecretKey);
    const result = await this.server.sendTransaction(signedTx);

    return result.hash;
  }

  /**
   * Get pool information
   * @param {string} tokenAddress - The token address
   * @returns {Promise<Object>} Pool information
   */
  async getPool(tokenAddress) {
    const result = await this.contract.get_pool(tokenAddress);
    return {
      token: result.token,
      totalSupply: result.total_supply,
      totalBorrowed: result.total_borrowed,
      supplyRate: result.supply_rate,
      borrowRate: result.borrow_rate,
      poolType: result.pool_type,
      collateralFactor: result.collateral_factor,
    };
  }

  /**
   * Get user position
   * @param {string} userPublicKey - The user public key
   * @returns {Promise<Object>} User position information
   */
  async getUserPosition(userPublicKey) {
    const result = await this.contract.get_user_position(userPublicKey);
    return {
      supplied: result.supplied,
      borrowed: result.borrowed,
      collateralFactor: result.collateral_factor,
    };
  }

  /**
   * Get public key from secret key
   * @param {string} secretKey - The secret key
   * @returns {string} The public key
   */
  getPublicKey(secretKey) {
    // This would use Stellar SDK to extract public key from secret
    // Implementation depends on the specific Stellar SDK version
    return secretKey; // Placeholder
  }

  /**
   * Get pool type enum value
   * @param {string} poolType - The pool type string
   * @returns {number} The pool type enum value
   */
  getPoolTypeEnum(poolType) {
    const poolTypes = {
      'fixed': 0,
      'variable': 1,
      'governance': 2,
    };
    return poolTypes[poolType] || 1; // Default to variable
  }

  /**
   * Wait for transaction confirmation
   * @param {string} txHash - The transaction hash
   * @param {number} timeout - Timeout in seconds
   * @returns {Promise<Object>} Transaction result
   */
  async waitForTransaction(txHash, timeout = 30) {
    return await this.server.getTransaction(txHash);
  }

  /**
   * Get account information
   * @param {string} publicKey - The public key
   * @returns {Promise<Object>} Account information
   */
  async getAccount(publicKey) {
    return await this.server.getAccount(publicKey);
  }
}

module.exports = BlendProtocol;
