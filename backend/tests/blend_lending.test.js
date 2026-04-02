/**
 * Blend Protocol Lending Contract Tests
 * 
 * Test suite for the Blend Protocol lending smart contract
 */

const { expect } = require('chai');
const BlendProtocol = require('../src/index');

describe('Blend Protocol Lending Contract', () => {
  let blend;
  let adminPublicKey;
  let adminSecretKey;
  let userPublicKey;
  let userSecretKey;
  let tokenAddress;

  beforeEach(async () => {
    // Initialize test environment
    const contractId = 'TEST_CONTRACT_ID';
    const rpcUrl = 'https://horizon-testnet.stellar.org';
    const networkPassphrase = 'Test SDF Network ; September 2015';
    
    blend = new BlendProtocol(contractId, rpcUrl, networkPassphrase);
    
    // Test accounts (in real implementation, these would be actual Stellar test accounts)
    adminPublicKey = 'GD5DJQD...';
    adminSecretKey = 'SA5DJQD...';
    userPublicKey = 'GD6DJQD...';
    userSecretKey = 'SA6DJQD...';
    tokenAddress = 'TOKEN_ADDRESS';
  });

  describe('Contract Initialization', () => {
    it('should initialize the contract with admin', async () => {
      const txHash = await blend.initialize(adminPublicKey, adminSecretKey);
      expect(txHash).to.be.a('string');
      expect(txHash).to.have.length(64); // Stellar transaction hash length
    });

    it('should not allow double initialization', async () => {
      await blend.initialize(adminPublicKey, adminSecretKey);
      
      try {
        await blend.initialize(adminPublicKey, adminSecretKey);
        expect.fail('Should have thrown an error for double initialization');
      } catch (error) {
        expect(error.message).to.include('Already initialized');
      }
    });
  });

  describe('Pool Management', () => {
    beforeEach(async () => {
      await blend.initialize(adminPublicKey, adminSecretKey);
    });

    it('should create a new lending pool', async () => {
      const txHash = await blend.createPool(
        adminSecretKey,
        tokenAddress,
        'fixed',
        7500 // 75% collateral factor
      );
      
      expect(txHash).to.be.a('string');
      
      // Verify pool was created
      const pool = await blend.getPool(tokenAddress);
      expect(pool.token).to.equal(tokenAddress);
      expect(pool.collateralFactor).to.equal(7500);
    });

    it('should get pool information', async () => {
      await blend.createPool(adminSecretKey, tokenAddress, 'variable', 8000);
      
      const pool = await blend.getPool(tokenAddress);
      expect(pool).to.have.property('token');
      expect(pool).to.have.property('totalSupply');
      expect(pool).to.have.property('totalBorrowed');
      expect(pool).to.have.property('supplyRate');
      expect(pool).to.have.property('borrowRate');
      expect(pool).to.have.property('collateralFactor');
    });
  });

  describe('Lending Operations', () => {
    beforeEach(async () => {
      await blend.initialize(adminPublicKey, adminSecretKey);
      await blend.createPool(adminSecretKey, tokenAddress, 'variable', 7500);
    });

    it('should allow users to supply tokens', async () => {
      const amount = '1000000000'; // 1000 tokens with 7 decimals
      
      const txHash = await blend.supply(userSecretKey, tokenAddress, amount);
      expect(txHash).to.be.a('string');
      
      // Verify user position
      const position = await blend.getUserPosition(userPublicKey);
      expect(position.supplied.get(tokenAddress)).to.equal(amount);
    });

    it('should allow users to borrow tokens', async () => {
      // First supply some tokens as collateral
      await blend.supply(userSecretKey, tokenAddress, '2000000000');
      
      // Then borrow
      const amount = '1000000000';
      const txHash = await blend.borrow(userSecretKey, tokenAddress, amount);
      expect(txHash).to.be.a('string');
      
      // Verify user position
      const position = await blend.getUserPosition(userPublicKey);
      expect(position.borrowed.get(tokenAddress)).to.equal(amount);
    });

    it('should prevent borrowing without sufficient collateral', async () => {
      // Supply only small amount
      await blend.supply(userSecretKey, tokenAddress, '100000000');
      
      try {
        // Try to borrow more than collateral allows
        await blend.borrow(userSecretKey, tokenAddress, '1000000000');
        expect.fail('Should have thrown an error for insufficient collateral');
      } catch (error) {
        expect(error.message).to.include('Insufficient collateral');
      }
    });

    it('should allow users to withdraw supplied tokens', async () => {
      const supplyAmount = '1000000000';
      await blend.supply(userSecretKey, tokenAddress, supplyAmount);
      
      const withdrawAmount = '500000000';
      const txHash = await blend.withdraw(userSecretKey, tokenAddress, withdrawAmount);
      expect(txHash).to.be.a('string');
      
      // Verify user position
      const position = await blend.getUserPosition(userPublicKey);
      expect(position.supplied.get(tokenAddress)).to.equal('500000000');
    });

    it('should allow users to repay borrowed tokens', async () => {
      // Supply and borrow first
      await blend.supply(userSecretKey, tokenAddress, '2000000000');
      await blend.borrow(userSecretKey, tokenAddress, '1000000000');
      
      // Repay
      const repayAmount = '500000000';
      const txHash = await blend.repay(userSecretKey, tokenAddress, repayAmount);
      expect(txHash).to.be.a('string');
      
      // Verify user position
      const position = await blend.getUserPosition(userPublicKey);
      expect(position.borrowed.get(tokenAddress)).to.equal('500000000');
    });

    it('should prevent withdrawing more than supplied', async () => {
      await blend.supply(userSecretKey, tokenAddress, '1000000000');
      
      try {
        await blend.withdraw(userSecretKey, tokenAddress, '2000000000');
        expect.fail('Should have thrown an error for insufficient supply');
      } catch (error) {
        expect(error.message).to.include('Insufficient supplied amount');
      }
    });

    it('should prevent repaying more than borrowed', async () => {
      await blend.supply(userSecretKey, tokenAddress, '2000000000');
      await blend.borrow(userSecretKey, tokenAddress, '1000000000');
      
      try {
        await blend.repay(userSecretKey, tokenAddress, '2000000000');
        expect.fail('Should have thrown an error for excessive repayment');
      } catch (error) {
        expect(error.message).to.include('Repayment amount exceeds borrowed amount');
      }
    });
  });

  describe('Admin Functions', () => {
    beforeEach(async () => {
      await blend.initialize(adminPublicKey, adminSecretKey);
      await blend.createPool(adminSecretKey, tokenAddress, 'variable', 7500);
    });

    it('should allow admin to update interest rates', async () => {
      const newSupplyRate = 600; // 6%
      const newBorrowRate = 900; // 9%
      
      const txHash = await blend.updateRates(
        adminSecretKey,
        tokenAddress,
        newSupplyRate,
        newBorrowRate
      );
      expect(txHash).to.be.a('string');
      
      // Verify updated rates
      const pool = await blend.getPool(tokenAddress);
      expect(pool.supplyRate).to.equal(newSupplyRate);
      expect(pool.borrowRate).to.equal(newBorrowRate);
    });

    it('should prevent non-admin from updating rates', async () => {
      try {
        await blend.updateRates(
          userSecretKey, // User instead of admin
          tokenAddress,
          600,
          900
        );
        expect.fail('Should have thrown an error for unauthorized access');
      } catch (error) {
        expect(error.message).to.include('Not authorized');
      }
    });

    it('should allow admin to pause the protocol', async () => {
      const txHash = await blend.pause(adminSecretKey);
      expect(txHash).to.be.a('string');
      
      // Operations should fail when paused
      try {
        await blend.supply(userSecretKey, tokenAddress, '1000000000');
        expect.fail('Should have thrown an error for paused protocol');
      } catch (error) {
        expect(error.message).to.include('Protocol is paused');
      }
    });

    it('should allow admin to unpause the protocol', async () => {
      await blend.pause(adminSecretKey);
      await blend.unpause(adminSecretKey);
      
      // Operations should work after unpausing
      const txHash = await blend.supply(userSecretKey, tokenAddress, '1000000000');
      expect(txHash).to.be.a('string');
    });
  });

  describe('Edge Cases', () => {
    beforeEach(async () => {
      await blend.initialize(adminPublicKey, adminSecretKey);
      await blend.createPool(adminSecretKey, tokenAddress, 'variable', 7500);
    });

    it('should handle zero amounts gracefully', async () => {
      try {
        await blend.supply(userSecretKey, tokenAddress, '0');
        expect.fail('Should have thrown an error for zero amount');
      } catch (error) {
        // Should handle zero amount appropriately
        expect(error).to.exist;
      }
    });

    it('should handle negative amounts gracefully', async () => {
      try {
        await blend.supply(userSecretKey, tokenAddress, '-1000000000');
        expect.fail('Should have thrown an error for negative amount');
      } catch (error) {
        // Should handle negative amount appropriately
        expect(error).to.exist;
      }
    });

    it('should handle invalid token addresses', async () => {
      try {
        await blend.supply(userSecretKey, 'INVALID_ADDRESS', '1000000000');
        expect.fail('Should have thrown an error for invalid address');
      } catch (error) {
        // Should handle invalid address appropriately
        expect(error).to.exist;
      }
    });
  });
});
