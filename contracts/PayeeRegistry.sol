// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract PayeeRegistry {
    mapping(bytes32 => address) private owners;
    mapping(address => string) public nameOf;

    event NameRegistered(string name, address indexed owner);

    function register(string calldata name) external {
        bytes32 key = keccak256(bytes(name));
        require(bytes(name).length > 2, "Name too short");
        require(owners[key] == address(0), "Name taken");
        require(bytes(nameOf[msg.sender]).length == 0, "Already registered");
        owners[key] = msg.sender;
        nameOf[msg.sender] = name;
        emit NameRegistered(name, msg.sender);
    }

    function lookup(string calldata name) external view returns (address) {
        return owners[keccak256(bytes(name))];
    }
}