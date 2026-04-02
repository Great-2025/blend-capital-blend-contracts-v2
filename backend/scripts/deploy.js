#!/usr/bin/env node

/**
 * Blend Protocol Deployment Script
 * 
 * This script deploys the Blend Protocol smart contracts to the Stellar network.
 * It supports both testnet and mainnet deployments.
 */

const { Contract, SorobanRpc, TransactionBuilder, Networks, BASE_FEE } = require('@stellar/stellar-sdk');
const fs = require('fs');
const path = require('path');

// Configuration
const NETWORKS = {
  testnet: {
    rpcUrl: 'https://soroban-testnet.stellar.org',
    networkPassphrase: 'Test SDF Network ; September 2015',
    friendbotUrl: 'https://friendbot.stellar.org',
  },
  mainnet: {
    rpcUrl: 'https://soroban.stellar.org',
    networkPassphrase: 'Public Global Stellar Network ; September 2015',
    friendbotUrl: null,
  },
};

/**
 * Deployment class for Blend Protocol
 */
class BlendDeployer {
  constructor(network, deployerSecretKey) {
    this.network = NETWORKS[network];
    if (!this.network) {
      throw new Error(`Invalid network: ${network}. Use 'testnet' or 'mainnet'`);
    }
    
    this.deployerSecretKey = deployerSecretKey;
    this.deployerPublicKey = this.getPublicKey(deployerSecretKey);
    this.server = new SorobanRpc.Server(this.network.rpcUrl);
  }

  /**
   * Deploy the Blend Protocol contracts
   */
  async deploy() {
    console.log(`🚀 Deploying Blend Protocol to ${this.network.networkPassphrase.includes('Test') ? 'Testnet' : 'Mainnet'}`);
    console.log(`📧 Deployer: ${this.deployerPublicKey}`);
    
    try {
      // Fund account on testnet
      if (this.network.friendbotUrl) {
        await this.fundAccount();
      }
      
      // Load compiled contract
      const contractWasm = this.loadContractWasm();
      
      // Deploy contract
      const contractId = await this.deployContract(contractWasm);
      console.log(`✅ Contract deployed: ${contractId}`);
      
      // Initialize contract
      await this.initializeContract(contractId);
      
      // Create initial pools
      await this.createInitialPools(contractId);
      
      // Save deployment info
      this.saveDeploymentInfo(contractId);
      
      console.log('🎉 Deployment completed successfully!');
      console.log(`📋 Contract ID: ${contractId}`);
      console.log(`🌐 Explorer: https://stellar.expert/explorer/testnet/contract/${contractId}`);
      
      return contractId;
    } catch (error) {
      console.error('❌ Deployment failed:', error.message);
      throw error;
    }
  }

  /**
   * Fund account using friendbot (testnet only)
   */
  async fundAccount() {
    console.log('💰 Funding account with friendbot...');
    
    try {
      const response = await fetch(`${this.network.friendbotUrl}?addr=${this.deployerPublicKey}`);
      const result = await response.json();
      
      if (response.ok) {
        console.log(`✅ Account funded: ${result.lumens} XLM`);
      } else {
        console.log('ℹ️ Account already funded or friendbot unavailable');
      }
    } catch (error) {
      console.log('ℹ️ Could not fund account (may already exist)');
    }
  }

  /**
   * Load compiled contract WASM
   */
  loadContractWasm() {
    const wasmPath = path.join(__dirname, '..', 'target', 'wasm32-unknown-unknown', 'release', 'blend_protocol_stellar.wasm');
    
    if (!fs.existsSync(wasmPath)) {
      throw new Error(`Contract WASM not found at ${wasmPath}. Please run 'npm run build' first.`);
    }
    
    return fs.readFileSync(wasmPath);
  }

  /**
   * Deploy contract to network
   */
  async deployContract(contractWasm) {
    console.log('📦 Deploying contract...');
    
    const account = await this.server.getAccount(this.deployerPublicKey);
    
    const transaction = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.network.networkPassphrase,
    })
      .addOperation(
        TransactionBuilder.buildContractCreateOperation({
          wasm: contractWasm,
          address: this.deployerPublicKey,
        })
      )
      .setTimeout(30)
      .build();

    const preparedTx = await this.server.prepareTransaction(transaction);
    const signedTx = preparedTx.sign(this.deployerSecretKey);
    const result = await this.server.sendTransaction(signedTx);
    
    if (result.status === 'ERROR') {
      throw new Error(`Contract deployment failed: ${result.errorResult}`);
    }
    
    // Wait for transaction confirmation
    const txResult = await this.server.getTransaction(result.hash);
    if (txResult.status !== 'SUCCESS') {
      throw new Error(`Transaction failed: ${txResult.resultXdr}`);
    }
    
    // Extract contract ID from result
    const contractId = txResult.resultXdr.value().contractId().toString('hex');
    return contractId;
  }

  /**
   * Initialize the deployed contract
   */
  async initializeContract(contractId) {
    console.log('⚙️ Initializing contract...');
    
    const contract = new Contract(contractId);
    const account = await this.server.getAccount(this.deployerPublicKey);
    
    const transaction = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.network.networkPassphrase,
    })
      .addOperation(contract.call("initialize", this.deployerPublicKey))
      .setTimeout(30)
      .build();

    const preparedTx = await this.server.prepareTransaction(transaction);
    const signedTx = preparedTx.sign(this.deployerSecretKey);
    const result = await this.server.sendTransaction(signedTx);
    
    if (result.status === 'ERROR') {
      throw new Error(`Contract initialization failed: ${result.errorResult}`);
    }
    
    console.log('✅ Contract initialized');
  }

  /**
   * Create initial lending pools
   */
  async createInitialPools(contractId) {
    console.log('🏊 Creating initial pools...');
    
    const contract = new Contract(contractId);
    const account = await this.server.getAccount(this.deployerPublicKey);
    
    // Example pools (in real implementation, these would be actual token addresses)
    const pools = [
      {
        token: 'CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2Y2Y3PG2RTSPGL5ALV', // USDC
        type: 'variable',
        collateralFactor: 8000, // 80%
      },
      {
        token: 'CA3D5KRYM6CB7OWQ6TWYRR3Z4T7VNZLRZA56H5ODMECZ2X6GHQK5IXEN', // XLM
        type: 'variable',
        collateralFactor: 7500, // 75%
      },
    ];
    
    for (const pool of pools) {
      const poolTypeEnum = this.getPoolTypeEnum(pool.type);
      
      const transaction = new TransactionBuilder(account, {
        fee: BASE_FEE,
        networkPassphrase: this.network.networkPassphrase,
      })
        .addOperation(contract.call(
          "create_pool",
          pool.token,
          poolTypeEnum,
          pool.collateralFactor
        ))
        .setTimeout(30)
        .build();

      const preparedTx = await this.server.prepareTransaction(transaction);
      const signedTx = preparedTx.sign(this.deployerSecretKey);
      const result = await this.server.sendTransaction(signedTx);
      
      if (result.status === 'ERROR') {
        console.warn(`⚠️ Failed to create pool for ${pool.token}: ${result.errorResult}`);
      } else {
        console.log(`✅ Created pool for ${pool.token}`);
      }
    }
  }

  /**
   * Save deployment information
   */
  saveDeploymentInfo(contractId) {
    const deploymentInfo = {
      contractId,
      network: this.network.networkPassphrase.includes('Test') ? 'testnet' : 'mainnet',
      deployer: this.deployerPublicKey,
      timestamp: new Date().toISOString(),
      rpcUrl: this.network.rpcUrl,
    };
    
    const deploymentsPath = path.join(__dirname, '..', 'deployments');
    if (!fs.existsSync(deploymentsPath)) {
      fs.mkdirSync(deploymentsPath, { recursive: true });
    }
    
    const filename = `deployment-${deploymentInfo.network}-${Date.now()}.json`;
    const filepath = path.join(deploymentsPath, filename);
    
    fs.writeFileSync(filepath, JSON.stringify(deploymentInfo, null, 2));
    console.log(`📄 Deployment info saved to: ${filepath}`);
  }

  /**
   * Get public key from secret key
   */
  getPublicKey(secretKey) {
    // This would use Stellar SDK to extract public key from secret
    // Implementation depends on the specific Stellar SDK version
    return secretKey; // Placeholder
  }

  /**
   * Get pool type enum value
   */
  getPoolTypeEnum(poolType) {
    const poolTypes = {
      'fixed': 0,
      'variable': 1,
      'governance': 2,
    };
    return poolTypes[poolType] || 1;
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('Usage: node deploy.js <network> <secret-key>');
    console.log('  network: "testnet" or "mainnet"');
    console.log('  secret-key: Stellar secret key for deployment');
    process.exit(1);
  }
  
  const [network, secretKey] = args;
  
  try {
    const deployer = new BlendDeployer(network, secretKey);
    await deployer.deploy();
  } catch (error) {
    console.error('Deployment failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = BlendDeployer;
