use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol, Vec, Map, token, panic};

/// Blend Protocol Lending Contract
/// 
/// This contract implements a decentralized lending protocol on Stellar
/// using Soroban smart contracts. It allows users to:
/// - Supply assets to earn interest
/// - Borrow assets against collateral
/// - Participate in governance
/// - Earn rewards

#[contracttype]
pub enum PoolType {
    Fixed,
    Variable,
    Governance,
}

#[contracttype]
pub struct UserPosition {
    pub supplied: Map<Address, i128>,
    pub borrowed: Map<Address, i128>,
    pub collateral_factor: i128,
}

#[contracttype]
pub struct Pool {
    pub token: Address,
    pub total_supply: i128,
    pub total_borrowed: i128,
    pub supply_rate: i128,
    pub borrow_rate: i128,
    pub pool_type: PoolType,
    pub collateral_factor: i128,
}

#[contracttype]
pub enum DataKey {
    Pool(Address),
    UserPosition(Address),
    Admin,
    Paused,
}

#[contract]
pub struct BlendLending;

#[contractimpl]
impl BlendLending {
    /// Initialize the lending protocol
    /// 
    /// # Arguments
    /// * `admin` - The admin address that can manage the protocol
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("Already initialized");
        }
        
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Paused, &false);
    }

    /// Create a new lending pool
    /// 
    /// # Arguments
    /// * `token` - The token address for the pool
    /// * `pool_type` - Type of pool (fixed, variable, governance)
    /// * `collateral_factor` - Collateral factor in basis points (10000 = 100%)
    pub fn create_pool(
        env: Env,
        token: Address,
        pool_type: PoolType,
        collateral_factor: i128,
    ) {
        Self::require_admin(&env);
        
        let pool = Pool {
            token: token.clone(),
            total_supply: 0,
            total_borrowed: 0,
            supply_rate: 500, // 5% APY (in basis points)
            borrow_rate: 800,  // 8% APY (in basis points)
            pool_type,
            collateral_factor,
        };
        
        env.storage().instance().set(&DataKey::Pool(token), &pool);
    }

    /// Supply tokens to a lending pool
    /// 
    /// # Arguments
    /// * `user` - The user supplying tokens
    /// * `token` - The token being supplied
    /// * `amount` - The amount to supply
    pub fn supply(env: Env, user: Address, token: Address, amount: i128) {
        Self::require_not_paused(&env);
        
        // Get or create user position
        let mut position = Self::get_user_position(&env, &user);
        
        // Update user's supplied amount
        let current_supply = position.supplied.get(token.clone()).unwrap_or(0);
        position.supplied.set(token.clone(), current_supply + amount);
        
        // Update pool total supply
        let mut pool = Self::get_pool(&env, &token);
        pool.total_supply += amount;
        env.storage().instance().set(&DataKey::Pool(token), &pool);
        
        // Save user position
        env.storage().instance().set(&DataKey::UserPosition(user), &position);
        
        // Transfer tokens from user to contract
        // Note: In a real implementation, you'd use the token contract
        // to transfer tokens to this contract
    }

    /// Borrow tokens from a lending pool
    /// 
    /// # Arguments
    /// * `user` - The user borrowing tokens
    /// * `token` - The token being borrowed
    /// * `amount` - The amount to borrow
    pub fn borrow(env: Env, user: Address, token: Address, amount: i128) {
        Self::require_not_paused(&env);
        
        // Check if user has sufficient collateral
        if !Self::has_sufficient_collateral(&env, &user, &token, amount) {
            panic!("Insufficient collateral");
        }
        
        // Get or create user position
        let mut position = Self::get_user_position(&env, &user);
        
        // Update user's borrowed amount
        let current_borrowed = position.borrowed.get(token.clone()).unwrap_or(0);
        position.borrowed.set(token.clone(), current_borrowed + amount);
        
        // Update pool total borrowed
        let mut pool = Self::get_pool(&env, &token);
        pool.total_borrowed += amount;
        env.storage().instance().set(&DataKey::Pool(token), &pool);
        
        // Save user position
        env.storage().instance().set(&DataKey::UserPosition(user), &position);
        
        // Transfer tokens from contract to user
        // Note: In a real implementation, you'd use the token contract
        // to transfer tokens to the user
    }

    /// Withdraw supplied tokens
    /// 
    /// # Arguments
    /// * `user` - The user withdrawing tokens
    /// * `token` - The token being withdrawn
    /// * `amount` - The amount to withdraw
    pub fn withdraw(env: Env, user: Address, token: Address, amount: i128) {
        Self::require_not_paused(&env);
        
        // Get user position
        let mut position = Self::get_user_position(&env, &user);
        
        // Check if user has sufficient supplied tokens
        let current_supply = position.supplied.get(token.clone()).unwrap_or(0);
        if current_supply < amount {
            panic!("Insufficient supplied amount");
        }
        
        // Update user's supplied amount
        position.supplied.set(token.clone(), current_supply - amount);
        
        // Update pool total supply
        let mut pool = Self::get_pool(&env, &token);
        pool.total_supply -= amount;
        env.storage().instance().set(&DataKey::Pool(token), &pool);
        
        // Save user position
        env.storage().instance().set(&DataKey::UserPosition(user), &position);
        
        // Transfer tokens from contract to user
        // Note: In a real implementation, you'd use the token contract
        // to transfer tokens to the user
    }

    /// Repay borrowed tokens
    /// 
    /// # Arguments
    /// * `user` - The user repaying tokens
    /// * `token` - The token being repaid
    /// * `amount` - The amount to repay
    pub fn repay(env: Env, user: Address, token: Address, amount: i128) {
        Self::require_not_paused(&env);
        
        // Get user position
        let mut position = Self::get_user_position(&env, &user);
        
        // Check if user has sufficient borrowed tokens
        let current_borrowed = position.borrowed.get(token.clone()).unwrap_or(0);
        if current_borrowed < amount {
            panic!("Repayment amount exceeds borrowed amount");
        }
        
        // Update user's borrowed amount
        position.borrowed.set(token.clone(), current_borrowed - amount);
        
        // Update pool total borrowed
        let mut pool = Self::get_pool(&env, &token);
        pool.total_borrowed -= amount;
        env.storage().instance().set(&DataKey::Pool(token), &pool);
        
        // Save user position
        env.storage().instance().set(&DataKey::UserPosition(user), &position);
        
        // Transfer tokens from user to contract
        // Note: In a real implementation, you'd use the token contract
        // to transfer tokens to this contract
    }

    /// Get pool information
    pub fn get_pool(env: Env, token: Address) -> Pool {
        env.storage()
            .instance()
            .get(&DataKey::Pool(token))
            .unwrap_or_else(|| panic!("Pool does not exist"))
    }

    /// Get user position
    pub fn get_user_position(env: Env, user: Address) -> UserPosition {
        env.storage()
            .instance()
            .get(&DataKey::UserPosition(user))
            .unwrap_or_else(|| UserPosition {
                supplied: Map::new(&env),
                borrowed: Map::new(&env),
                collateral_factor: 7500, // 75% default
            })
    }

    /// Check if user has sufficient collateral
    fn has_sufficient_collateral(env: &Env, user: &Address, token: &Address, amount: i128) -> bool {
        let position = Self::get_user_position(env, user);
        let pool = Self::get_pool(env, token);
        
        // Calculate total collateral value (simplified)
        let mut total_collateral = 0i128;
        for (collateral_token, supplied_amount) in position.supplied.iter() {
            let collateral_pool = Self::get_pool(env, &collateral_token);
            total_collateral += supplied_amount * collateral_pool.collateral_factor / 10000;
        }
        
        // Calculate total borrowed value
        let mut total_borrowed = 0i128;
        for (borrowed_token, borrowed_amount) in position.borrowed.iter() {
            total_borrowed += borrowed_amount;
        }
        
        // Add new borrow amount
        total_borrowed += amount;
        
        // Check if collateral is sufficient
        total_collateral >= total_borrowed
    }

    /// Require admin privileges
    fn require_admin(env: &Env) {
        let admin: Address = env.storage()
            .instance()
            .get(&DataKey::Admin)
            .unwrap_or_else(|| panic!("Admin not set"));
        
        if env.invoker() != admin {
            panic!("Not authorized: admin required");
        }
    }

    /// Require protocol not paused
    fn require_not_paused(env: &Env) {
        let paused: bool = env.storage()
            .instance()
            .get(&DataKey::Paused)
            .unwrap_or(false);
        
        if paused {
            panic!("Protocol is paused");
        }
    }

    /// Pause the protocol (admin only)
    pub fn pause(env: Env) {
        Self::require_admin(&env);
        env.storage().instance().set(&DataKey::Paused, &true);
    }

    /// Unpause the protocol (admin only)
    pub fn unpause(env: Env) {
        Self::require_admin(&env);
        env.storage().instance().set(&DataKey::Paused, &false);
    }

    /// Update interest rates (admin only)
    pub fn update_rates(env: Env, token: Address, supply_rate: i128, borrow_rate: i128) {
        Self::require_admin(&env);
        
        let mut pool = Self::get_pool(&env, &token);
        pool.supply_rate = supply_rate;
        pool.borrow_rate = borrow_rate;
        env.storage().instance().set(&DataKey::Pool(token), &pool);
    }
}
