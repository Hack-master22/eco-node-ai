# EcoNode AI: Multi-Agent Reinforcement Learning & BFT Microgrid Consensus

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](#license)
[![Architecture: Hybrid Python/C++](https://img.shields.io/badge/Architecture-Hybrid%20Python%2FC%2B%2B-blue.svg)](#architecture)
[![Core: MARL / NEAT](https://img.shields.io/badge/Core-MARL%20%2F%20NEAT-orange.svg)](#neuroevolution-core)
[![Consensus: BFT Engine](https://img.shields.io/badge/Consensus-Byzantine%20Fault%20Tolerance-brightgreen.svg)](#byzantine-fault-tolerant-consensus)

EcoNode AI is a high-performance, decentralized energy management system designed to coordinate microgrid nodes. It utilizes Multi-Agent Reinforcement Learning (MARL) for local optimizations (BESS policies, P2P trading) alongside a Byzantine Fault Tolerant (BFT) consensus protocol to isolate compromised or malicious nodes. Heavy optimization is achieved through a C++ core execution engine bridged with a Python orchestration layer.

> [!IMPORTANT]
> **Proprietary Software Notice**  
> This repository contains the public architectural design, class structures, and interface specifications of the EcoNode AI system. The core algorithms, mathematical weights, and proprietary reinforcement learning logic have been stripped or stubbed out to protect intellectual property.

---

## 🛠️ System Architecture

The ecosystem splits responsibility between a fast C++ telemetry/simulation runner and a Python orchestration loop managing state, consensus, and event distribution.

```mermaid
graph TD
    subgraph UI Telemetry Panel (Browser)
        Index[index.html] --> Script[script.js]
    end

    subgraph Python Orchestration (app.py)
        FlaskIO[Flask & Socket.IO Server]
        Consensus[Consensus Engine]
        BFT[BFT Outlier Detection]
        Forecast[Predictive Forecaster]
        Dispatch[Dispatch Manager]
        Bridge[C++ IPC Bridge]
    end

    subgraph High-Performance Core (C++)
        TickEngine[cpp_tick_engine.exe]
        CoreEnv[microgrid_core.pyd]
    end

    %% Communication Flows
    Script <-->|WebSocket Events| FlaskIO
    FlaskIO -->|Node Telemetry| BFT
    BFT -->|Sanitized State| Forecast
    Forecast -->|Risk Assessment| Dispatch
    FlaskIO -->|JSON Payload via stdio| Bridge
    Bridge <-->|Low-Latency Pipe| TickEngine
    CoreEnv -->|Gym Interface / Step Evaluation| FlaskIO
```

---

## 📂 Key Architecture Design

### 1. Hybrid C++ Execution Bridge
To support high-frequency decision steps and simulate complex energy flows without performance bottlenecks, the system uses two distinct C++ integrations:
*   **Stdio JSON Pipe (`cpp_tick_engine`)**: A compiled binary managing standard grid balancing equations. Telemetry states are serialized into JSON, piped directly over standard input, calculated in C++, and returned via standard output with minimal latency overhead.
*   **Pybind11 Environment (`microgrid_core`)**: The simulation environment is exposed as an importable Python module, allowing the evolutionary neural network loop to run hundreds of iterations per second during training.

### 2. Byzantine Fault Tolerant (BFT) Consensus
In decentralized networks, edge nodes (households) may report fraudulent battery metrics or anomalous energy generations. The BFT engine applies:
*   **Statistical Outliers (IQR)**: Dynamically monitors reports from peers and filters out nodes deviating from the local Interquartile Range (IQR).
*   **Physical Validity Checks**: Identifies physically impossible values, such as negative generation or scaling battery parameters.
*   **Temporal Traitor Isolation**: Traces historic charge/discharge velocity to catch nodes exhibiting anomalous jumps. Quarantine flags are immediately distributed to cut untrusted nodes from peer-to-peer (P2P) trading.

### 3. Neuroevolution Core
Leverages NeuroEvolution of Augmenting Topologies (NEAT) to evolve two tiers of control agents:
*   **Central Grid Brain**: Maximizes overall system state and macro storage efficiency.
*   **Household MARL Brains**: Focus on individual trading limits and battery policies based on local weather forecasts.

---

## 🚀 Setup & Execution (Interface Only)

This repository serves as a showcase of design patterns, modules, and C++ bindings.

```bash
# Install frontend and development server dependencies
npm install

# Start the mock socket server interface
python app.py
```

---

## 🛡️ License

All rights reserved. This codebase is proprietary software. Any copying, redistribution, modification, compilation, reverse-engineering, or ingestion of this repository into machine-learning model training sets (AI training, scraping, or automated code-generation models) is strictly prohibited.
