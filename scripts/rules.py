"""Keyword and file rules that sort repos into categories and skills."""
import re


def words(text):
    """'AzureLogicApps-demo' -> ' azure logic apps demo '"""
    text = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", text)
    return " " + re.sub(r"[^a-z0-9+#.]+", " ", text.lower()).strip() + " "


def has(text, keys):
    return any(f" {k} " in text for k in keys.split("|"))


# First match wins, so the more specific subjects come first.
CATEGORIES = [
    ("Video & Animation", "video|videos|animation|animations|animate|anime|remotion|gsap|youtube|obs|film|cartoon|slideshow|premiere|resolve|davinci|capcut|higgsfield|elevenlabs|voice|subtitle|transcribe|podcast|thumbnail|reel|3d|blender|veo|edit|lower|chalk|camera"),
    ("Certification & Learning", "certification|certificate|certifications|cert|course|courses|exam|learning|learn|training|tutorial|study|workshop|lesson|quiz|skool|bootcamp|kata|proctor|curriculum"),
    ("DevOps & Cloud", "devops|kubernetes|k8s|k3s|docker|terraform|azure|aws|gcp|cloudflare|helm|rancher|argocd|argo|prometheus|grafana|thanos|loki|jenkins|pipeline|pipelines|ansible|vps|iac|infrastructure|openshift|minikube|linux|network|codespaces|doppler|vault|gitops|cloud|fly|istio|nginx|logic"),
    ("AI & Agents", "ai|agent|agents|agentic|claude|gpt|chatgpt|openai|llm|llms|mcp|prompt|prompts|prompting|rag|gemini|ollama|langchain|langgraph|copilot|crewai|n8n|anthropic|codex|llama|huggingface|embedding|embeddings|qdrant|vector|hermes|bot|tool|subagent|context|kilocode|bmad"),
    ("Testing & QA", "test|tests|testing|selenium|cypress|playwright|qa|sonar|sonarqube|jmeter|specflow"),
    ("Data & Analytics", "data|analytics|analysis|dashboard|sql|database|postgres|metrics|streamlit|pandas|supabase|graphql|statistics|report"),
    ("Business & Admin", "business|invoice|contract|contracts|marketing|sales|client|customer|customers|job|cv|resume|finance|tax|accounting|legal|management|partner|outreach|leads|crm|pricing|passport|contacts|email|property"),
    ("Web & Apps", "web|website|site|portfolio|app|apps|extension|chrome|browser|wordpress|react|html|landing|api|mobile|calculator"),
    ("Automation & Tools", "automation|automate|script|scripts|tool|tools|cli|powershell|autohotkey|streamdeck|terminal|helper|utility|workflow|workstation|shortcut|hook|hooks|mac|windows"),
]
OTHER = "Other / Scratch"


def category(repo):
    name = words(repo["name"])
    rest = words(repo["description"] + " " + " ".join(repo["topics"]))
    for text in (name, rest):
        for cat, keys in CATEGORIES:
            if has(text, keys):
                return cat
    return OTHER


# skill: (group, words in name/description/topics, main language, file pattern)
SKILLS = {
    "Claude Code": ("AI & agents", "claude|claude code", "", r"(^|/)(CLAUDE\.md|\.claude/)"),
    "Agent skills": ("AI & agents", "skills", "", r"(^|/)SKILL\.md$"),
    "MCP servers": ("AI & agents", "mcp", "", r"(^|/)\.?mcp\.json$"),
    "AI agents": ("AI & agents", "agent|agents|agentic|subagent|crewai|langgraph|a2a", "", r"(^|/)(AGENTS\.md|agents/[^/]+\.(md|py|ts|js))$"),
    "Prompt engineering": ("AI & agents", "prompt|prompts|prompting", "", r"(^|/)prompts?/|(^|/)prompts?\.(md|txt)$"),
    "RAG & vector search": ("AI & agents", "rag|embedding|embeddings|qdrant|vector|pinecone|chroma", "", r""),
    "Local models": ("AI & agents", "ollama|llama|huggingface|lm studio", "", r"(^|/)Modelfile$"),
    "n8n": ("AI & agents", "n8n", "", r"n8n[^/]*\.json$"),
    "Docker": ("Cloud & DevOps", "docker|dockerfile", "", r"(^|/)(Dockerfile[^/]*|docker-compose[^/]*\.ya?ml|compose\.ya?ml)$"),
    "Kubernetes": ("Cloud & DevOps", "kubernetes|k8s|k3s|minikube|rancher|openshift", "", r"(^|/)(k8s|kubernetes|manifests)/.*\.ya?ml$"),
    "Helm & GitOps": ("Cloud & DevOps", "helm|argocd|argo|gitops|flux", "", r"(^|/)Chart\.yaml$"),
    "Terraform": ("Cloud & DevOps", "terraform", "HCL", r"\.tf$"),
    "GitHub Actions": ("Cloud & DevOps", "github actions", "", r"^\.github/workflows/.*\.ya?ml$"),
    "Azure": ("Cloud & DevOps", "azure|bicep", "Bicep", r"(^|/)azure-pipelines[^/]*\.ya?ml$|\.bicep$"),
    "Fly.io": ("Cloud & DevOps", "fly.io", "", r"(^|/)fly\.toml$"),
    "Cloudflare": ("Cloud & DevOps", "cloudflare", "", r"(^|/)wrangler\.(toml|jsonc?)$"),
    "Monitoring": ("Cloud & DevOps", "prometheus|grafana|thanos|loki|monitoring|observability", "", r"(^|/)prometheus[^/]*\.ya?ml$"),
    "HTML & CSS": ("Languages & web", "", "HTML|CSS", r""),
    "JavaScript": ("Languages & web", "javascript|node|nodejs", "JavaScript", r"(^|/)package\.json$"),
    "TypeScript": ("Languages & web", "typescript", "TypeScript", r"(^|/)tsconfig\.json$"),
    "Python": ("Languages & web", "python", "Python|Jupyter Notebook", r"(^|/)(requirements\.txt|pyproject\.toml)$|\.py$"),
    "C# and .NET": ("Languages & web", "csharp|dotnet|.net|c#", "C#", r"\.csproj$"),
    "Shell scripting": ("Languages & web", "bash", "Shell", r""),
    "PowerShell": ("Languages & web", "powershell", "PowerShell", r"\.ps1$"),
    "React": ("Languages & web", "react|nextjs|next.js", "", r"\.(tsx|jsx)$|(^|/)next\.config\."),
    "Browser extensions": ("Languages & web", "chrome extension|browser extension", "", r""),
    "Remotion": ("Video & motion", "remotion", "", r"(^|/)remotion\.config\."),
    "GSAP animation": ("Video & motion", "gsap", "", r"gsap[^/]*\.js$"),
    "Video production": ("Video & motion", "video|videos|youtube|obs|film|premiere|davinci|capcut|podcast|thumbnail", "", r""),
    "AI voice & video": ("Video & motion", "elevenlabs|higgsfield|voice|veo|avatar|text to speech|tts", "", r""),
    "Animation": ("Video & motion", "animation|animations|animate|anime|cartoon|animated", "", r""),
    "Databases & SQL": ("Data & testing", "sql|postgres|mysql|database|mongodb|cosmos", "TSQL|PLpgSQL", r"\.sql$"),
    "Supabase": ("Data & testing", "supabase", "", r"(^|/)supabase/"),
    "Data analysis": ("Data & testing", "pandas|streamlit|analytics|data analysis|statistics", "Jupyter Notebook", r"\.ipynb$"),
    "Browser testing": ("Data & testing", "playwright|selenium|cypress|puppeteer", "", r"(^|/)(playwright|cypress)\.config\."),
    "Automated tests": ("Data & testing", "unit test|testing|tdd", "", r"(^|/)(tests?|__tests__)/|\.(test|spec)\.[jt]sx?$|(^|/)test_[^/]+\.py$"),
}
SKILL_FILES = {s: re.compile(p) for s, (_, _, _, p) in SKILLS.items() if p}


def skills(repo, files):
    text = words(" . ".join([repo["name"], repo["description"], *repo["topics"]]))
    out = []
    for skill, (_, keys, langs, _) in SKILLS.items():
        pattern = SKILL_FILES.get(skill)
        if ((keys and has(text, keys)) or (langs and repo["language"] in langs.split("|"))
                or (pattern and any(pattern.search(f) for f in files))):
            out.append(skill)
    return out
