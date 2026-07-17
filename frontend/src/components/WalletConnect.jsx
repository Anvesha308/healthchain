import React, { useEffect, useState } from "react";
import { ethers } from "ethers";

const SEPOLIA_CHAIN_ID = 11155111n;

export default function WalletConnect({
  walletAddress,
  setWalletAddress,
}) {
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");

  const shortenAddress = (address) =>
    `${address.slice(0, 6)}...${address.slice(-4)}`;

  const SEPOLIA_HEX_CHAIN_ID = "0xaa36a7"; // 11155111 in hex

  const verifyNetwork = async (provider) => {
    const network = await provider.getNetwork();

    if (network.chainId !== SEPOLIA_CHAIN_ID) {
      try {
        // Ask MetaMask to switch networks directly — triggers its native popup
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: SEPOLIA_HEX_CHAIN_ID }],
        });
      } catch (switchError) {
        // 4902 means Sepolia isn't added to this MetaMask at all
        if (switchError.code === 4902) {
          throw new Error(
            "Sepolia network not found in MetaMask. Please add it manually via Settings > Networks."
          );
        }
        throw new Error("Please approve switching to the Sepolia network in MetaMask.");
      }
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError("MetaMask is not installed.");
      return;
    }

    try {
      setConnecting(true);
      setError("");

      const provider = new ethers.BrowserProvider(window.ethereum);

      await verifyNetwork(provider);

      const accounts = await provider.send(
        "eth_requestAccounts",
        []
      );

      if (accounts.length === 0) {
        throw new Error("No wallet account found.");
      }

      setWalletAddress(accounts[0]);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to connect wallet.");
    } finally {
      setConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setError("");
  };

  const checkExistingConnection = async () => {
    if (!window.ethereum) return;

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);

      const accounts = await provider.send(
        "eth_accounts",
        []
      );

      if (accounts.length > 0) {
        await verifyNetwork(provider);
        setWalletAddress(accounts[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    checkExistingConnection();

    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        setWalletAddress(accounts[0]);
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on(
      "accountsChanged",
      handleAccountsChanged
    );

    window.ethereum.on(
      "chainChanged",
      handleChainChanged
    );

    return () => {
      window.ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );

      window.ethereum.removeListener(
        "chainChanged",
        handleChainChanged
      );
    };
  }, []);

  return (
    <div className="wallet-connect">
      {walletAddress ? (
        <div className="wallet-info">
          <span
            className="wallet-address"
            title={walletAddress}
          >
            {shortenAddress(walletAddress)}
          </span>

          <button
            onClick={disconnectWallet}
            aria-label="Disconnect Wallet"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={connectWallet}
          disabled={connecting}
          aria-label="Connect MetaMask Wallet"
        >
          {connecting
            ? "Connecting..."
            : "Connect Wallet"}
        </button>
      )}

      {error && (
        <div className="wallet-error">
          {error}
        </div>
      )}
    </div>
  );
}