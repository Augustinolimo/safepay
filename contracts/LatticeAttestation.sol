// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface INameRegistry {
    function lookup(string calldata name) external view returns (address);
}

/// @title LatticeAttestation
/// @notice Records which registered payee names Lattice has verified. Only the
///         verifier wallet can attest or revoke. Only a hash of the evidence is
///         stored, never personal data. It cannot move any funds.
contract LatticeAttestation {
    enum State { None, Verified, Revoked }

    struct Attestation {
        State state;
        address wallet;
        bytes32 evidenceHash;
        uint64 updatedAt;
    }

    address public immutable verifier;
    INameRegistry public immutable registry;

    mapping(bytes32 => Attestation) private records;

    event Attested(string name, address indexed wallet, bytes32 evidenceHash);
    event Revoked(string name, address indexed wallet);

    modifier onlyVerifier() {
        require(msg.sender == verifier, "Only verifier");
        _;
    }

    constructor(address _registry) {
        require(_registry != address(0), "Zero address");
        registry = INameRegistry(_registry);
        verifier = msg.sender;
    }

    function attest(string calldata name, bytes32 evidenceHash) external onlyVerifier {
        address wallet = registry.lookup(name);
        require(wallet != address(0), "Name not registered");
        require(evidenceHash != bytes32(0), "No evidence hash");
        records[keccak256(bytes(name))] =
            Attestation(State.Verified, wallet, evidenceHash, uint64(block.timestamp));
        emit Attested(name, wallet, evidenceHash);
    }

    function revoke(string calldata name) external onlyVerifier {
        Attestation storage a = records[keccak256(bytes(name))];
        require(a.state == State.Verified, "Not verified");
        a.state = State.Revoked;
        a.updatedAt = uint64(block.timestamp);
        emit Revoked(name, a.wallet);
    }

    function statusOf(string calldata name)
        external
        view
        returns (State state, address wallet, bytes32 evidenceHash, uint64 updatedAt)
    {
        Attestation storage a = records[keccak256(bytes(name))];
        return (a.state, a.wallet, a.evidenceHash, a.updatedAt);
    }
}
