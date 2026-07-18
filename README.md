# EcoNode AI: A Centralized and Decentralized P2P Multiagent Environmental Control System

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](#license)
[![Architecture: Centralized & Decentralized](https://img.shields.io/badge/Architecture-Centralized%20%26%20Decentralized-blue.svg)](#architecture)
[![Consensus: BFT Fault-Tolerant](https://img.shields.io/badge/Consensus-Fault%20Tolerant-brightgreen.svg)](#byzantine-fault-tolerant-consensus)

EcoNode AI is a high-performance grid management architecture designed to operate as a centralized grid optimization platform that seamlessly transitions into a decentralized P2P trading network under emergency conditions. The system features a custom Byzantine Fault Tolerant (BFT) consensus protocol to guarantee fault tolerance by detecting and isolating anomalous or malicious nodes.

> [!IMPORTANT]
> **Proprietary Software Notice**  
> This repository contains the public architectural design, class structures, and interface specifications of the EcoNode AI system. The core algorithms, mathematical weights, and proprietary reinforcement learning logic have been stripped or stubbed out to protect intellectual property.

---

## 🛠️ System Architecture

The project implements a hybrid architecture combining a centralized utility grid with a decentralized node topology:

*   **Centralized Grid System**: In standard operation, the system centrally optimizes power collection, weather forecasting, and macro battery dispatch across all grid-tied nodes.
*   **Decentralized P2P Subsystem**: If the central grid is cut off (Sabotage/Emergency mode), the system switches to a decentralized P2P energy routing protocol where adjacent edge nodes trade energy autonomously using localized mesh-network maps.
*   **Fault-Tolerant Consensus Layer**: An active Byzantine Fault Tolerance (BFT) engine continuously evaluates node reports, scoring anomalies based on physical validity and statistical outliers to isolate compromised nodes and prevent corrupted data propagation.

```mermaid
graph TD
    subgraph UI_Telemetry [UI Telemetry Panel]
        Index[index.html] --> Script[script.js]
    end

    subgraph Python_Orchestration [Python Orchestration]
        FlaskIO[Flask & Socket.IO Server]
        Consensus[Consensus Engine]
        BFT[BFT Outlier Detection]
        Forecast[Predictive Forecaster]
        Dispatch[Dispatch Manager]
        Bridge[C++ IPC Bridge]
    end

    subgraph High_Performance_Core [High-Performance Core C++]
        TickEngine[cpp_tick_engine.exe]
        CoreEnv[microgrid_core.pyd]
    end

    %% Communication Flows
    Script <-->|WebSocket Events| FlaskIO
    FlaskIO -->|Node Telemetry| Consensus
    Consensus -->|Validates Reports| BFT
    BFT -->|Sanitized State| Forecast
    Forecast -->|Risk Assessment| Dispatch
    FlaskIO -->|JSON Payload via stdio| Bridge
    Bridge <-->|Low-Latency Pipe| TickEngine
    CoreEnv -->|Gym Interface / Step Evaluation| FlaskIO
```

---

## 📂 Core System Architecture & AI Logic

### Layer 00 // Low-Latency Optimization Core
*   **⚡ MARL CALCULATION ENGINE (High-Performance Computation)**: Handles core AI logic and grid calculations with minimal delay.
*   **🔌 INTER-PROCESS BRIDGE (Cross-Language Communication)**: Connects different system components for seamless data flow.

### Layer 01 // External Telemetry & Forecasting
*   **🌤️ ENVIRONMENTAL SYSTEM (Dynamic Hazard Modeling)**: Incorporates real-world conditions to simulate environmental impacts.
*   **🔮 PREDICTIVE FORECASTING (Stability Prediction System)**: Uses historical data to anticipate future grid conditions.
*   **🧪 ADVERSARIAL TESTING (Fault Injection System)**: Simulates failures and attacks to test grid resilience.

### Layer 02 // Central Macrogrid Coordination
*   **🏢 CENTRAL MACROGRID INFRASTRUCTURE**:
    *   **Grid Solar Generation**: Primary grid-level power production facility.
    *   **Centralized Storage**: Large-scale energy storage for grid stability.

### Layer 03 // Integrity & Consensus
*   **🛡️ FAULT DETECTION SYSTEM**: Monitors grid data for anomalies, inconsistencies, and malicious behavior.
*   **🤝 DECENTRALIZED CONSENSUS**: Coordinates decisions across multiple grid nodes for reliable operation.

### Layer 04 // Distributed Edge Agents
*   **✅ TRUSTED EDGE AGENT**: Reliable, verified node that contributes honestly to the grid.
*   **⚠️ ADVERSARIAL AGENT**: Compromised or malicious node that provides false information.
*   **🚫 QUARANTINED AGENT**: Identified and isolated node that is excluded from decision-making.

> **Note:** The *SABOTAGE MAIN* mode decouples agents from the central core, switching the entire network to localized decentralized operation.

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
