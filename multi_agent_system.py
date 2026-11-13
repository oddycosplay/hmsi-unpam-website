import os
import sys
from pathlib import Path
from typing import Dict, Any, List
import yaml


class SubAgent:
    """
    Representasi Sub-Agent individual dengan konfigurasi LLM, tools, dan system prompt.
    """
    def __init__(self, agent_id: str, role: str, model: str, tools: List[str], system_prompt: str, temperature: float = 0.2):
        self.agent_id = agent_id
        self.role = role
        self.model = model
        self.tools = tools
        self.system_prompt = system_prompt.strip()
        self.temperature = temperature

    def execute(self, task_description: str) -> str:
        """
        Mengeksekusi tugas yang didelegasikan kepada sub-agent.
        """
        print(f"[{self.role}] Sedang memproses tugas: {task_description}")
        # Placeholder integrasi API LLM / Tools eksekusi
        return f"Hasil dari {self.role} untuk tugas '{task_description}'"


class MultiAgentSystem:
    """
    Orkestrator Multi-Agent yang memuat konfigurasi dari file YAML dan mengatur alur kerja antar-agen.
    """
    def __init__(self, config_file: str):
        self.config_file = config_file
        self.agents: Dict[str, SubAgent] = {}
        self.project_name: str = ""
        self.version: str = ""
        self.load_config(config_file)

    def load_config(self, config_file: str) -> None:
        path = Path(config_file)
        if not path.is_file():
            raise FileNotFoundError(f"Konfigurasi agen tidak ditemukan di: {config_file}")

        with open(path, "r", encoding="utf-8") as f:
            config: Dict[str, Any] = yaml.safe_load(f)

        self.project_name = config.get("project", "Belum ditentukan pada requirement.")
        self.version = config.get("version", "1.0")

        for agent_data in config.get("agents", []):
            agent = SubAgent(
                agent_id=agent_data["id"],
                role=agent_data["role"],
                model=agent_data.get("model", "gpt-4o"),
                tools=agent_data.get("tools", []),
                system_prompt=agent_data.get("system_prompt", ""),
                temperature=float(agent_data.get("temperature", 0.2))
            )
            self.agents[agent_data["id"]] = agent

    def run_workflow(self, user_prompt: str) -> Dict[str, Any]:
        """
        Alur kerja sekuensial (Sequential Workflow) enterprise:
        1. Manager menganalisis prompt
        2. Researcher riset kebutuhan & komparasi
        3. BA menyusun PRD & Acceptance Criteria
        4. UI/UX menyusun Wireframe & Flow
        5. Coder melakukan implementasi teknis
        6. QA memverifikasi dan menyusun test cases
        """
        if "manager_agent" not in self.agents:
            raise KeyError("manager_agent wajib terdaftar dalam konfigurasi sistem.")

        print(f"\n=======================================================")
        print(f"Proyek: {self.project_name} (v{self.version})")
        print(f"=== Manager Menerima Request: {user_prompt} ===")
        print(f"=======================================================\n")

        workflow_results = {}

        # 1. Riset
        if "researcher_agent" in self.agents:
            workflow_results["research"] = self.agents["researcher_agent"].execute(
                f"Riset fitur & pembanding terkait: {user_prompt}"
            )

        # 2. Business Analyst
        if "ba_agent" in self.agents:
            workflow_results["ba_spec"] = self.agents["ba_agent"].execute(
                "Buat PRD & User Stories berdasarkan hasil riset"
            )

        # 3. UI/UX
        if "uiux_agent" in self.agents:
            workflow_results["design"] = self.agents["uiux_agent"].execute(
                "Buat Wireframe & User Flow berdasarkan spesifikasi BA"
            )

        # 4. Coder
        if "coder_agent" in self.agents:
            workflow_results["code"] = self.agents["coder_agent"].execute(
                "Implementasikan modul/kode berdasarkan PRD & Design"
            )

        # 5. QA
        if "qa_agent" in self.agents:
            workflow_results["qa_report"] = self.agents["qa_agent"].execute(
                "Uji kode, verifikasi linter, dan buat Test Cases"
            )

        print("\n[Status] Alur kerja multi-agent berhasil diselesaikan.")
        return workflow_results


if __name__ == "__main__":
    current_dir = Path(__file__).resolve().parent
    config_path = current_dir / "agents_config.yaml"

    if not config_path.exists():
        config_path = Path("agents_config.yaml")

    try:
        system = MultiAgentSystem(str(config_path))
        print(f"Berhasil memuat {len(system.agents)} agen dari {config_path.name}:")
        for agent_id, agent in system.agents.items():
            print(f" - [{agent.role}] ({agent.agent_id}) | Model: {agent.model}")

        # Contoh eksekusi alur kerja
        # system.run_workflow("Implementasi modul autentikasi dan otorisasi pengguna")
    except Exception as e:
        print(f"[Error] Gagal menjalankan MultiAgentSystem: {e}", file=sys.stderr)
