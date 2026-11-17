// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

interface IPayeeRegistry {
    function lookup(string calldata name) external view returns (address);
}

/// @title SafePayEscrow
/// @notice Payer deposits tUSD8 for a registered payee name. The payer can cancel
///         for a full refund during the cancel window; after it, only the payee can withdraw.
///         No admin, no owner: only the payer and payee can ever move a payment.
contract SafePayEscrow {
    uint256 public constant CANCEL_WINDOW = 10 minutes;

    enum Status { None, Pending, Cancelled, Withdrawn }

    struct Payment {
        address payer;
        address payee;
        uint256 amount;
        uint64 createdAt;
        Status status;
    }

    IERC20 public immutable token;
    IPayeeRegistry public immutable registry;

    uint256 public nextId;
    mapping(uint256 => Payment) public payments;

    event Deposited(uint256 indexed id, address indexed payer, address indexed payee, string name, uint256 amount);
    event Cancelled(uint256 indexed id, address indexed payer, uint256 amount);
    event Withdrawn(uint256 indexed id, address indexed payee, uint256 amount);

    constructor(address _token, address _registry) {
        require(_token != address(0) && _registry != address(0), "Zero address");
        token = IERC20(_token);
        registry = IPayeeRegistry(_registry);
    }

    /// @notice Lock `amount` for the wallet registered under `name`.
    ///         The payer must first approve this contract on the token.
    function deposit(string calldata name, uint256 amount) external returns (uint256 id) {
        require(amount > 0, "Amount is zero");
        address payee = registry.lookup(name);
        require(payee != address(0), "Payee not registered");
        require(payee != msg.sender, "Cannot pay yourself");

        id = nextId++;
        payments[id] = Payment({
            payer: msg.sender,
            payee: payee,
            amount: amount,
            createdAt: uint64(block.timestamp),
            status: Status.Pending
        });

        require(token.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        emit Deposited(id, msg.sender, payee, name, amount);
    }

    /// @notice Payer takes the money back, only inside the cancel window.
    function cancel(uint256 id) external {
        Payment storage p = payments[id];
        require(p.status == Status.Pending, "Not pending");
        require(msg.sender == p.payer, "Only payer");
        require(block.timestamp < uint256(p.createdAt) + CANCEL_WINDOW, "Cancel window closed");

        p.status = Status.Cancelled;
        require(token.transfer(p.payer, p.amount), "Refund failed");
        emit Cancelled(id, p.payer, p.amount);
    }

    /// @notice Payee collects the money, only after the cancel window has closed.
    function withdraw(uint256 id) external {
        Payment storage p = payments[id];
        require(p.status == Status.Pending, "Not pending");
        require(msg.sender == p.payee, "Only payee");
        require(block.timestamp >= uint256(p.createdAt) + CANCEL_WINDOW, "Cancel window still open");

        p.status = Status.Withdrawn;
        require(token.transfer(p.payee, p.amount), "Withdraw failed");
        emit Withdrawn(id, p.payee, p.amount);
    }
}