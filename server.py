"""Реальний read-only MCP-сервер через локальний stdio."""
from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations
from schemas import ConfigID, Metrics, Efficiency, Comparison
import functions as core

mcp = FastMCP("AI Evaluation MCP")
READ_ONLY = ToolAnnotations(readOnlyHint=True, destructiveHint=False,
                            idempotentHint=True, openWorldHint=False)

@mcp.tool(annotations=READ_ONLY, structured_output=True)
def get_configuration_metrics(configuration: ConfigID) -> Metrics:
    """Read synthetic metrics for BASELINE, LLM, RAG or KG_LLM."""
    return core.get_configuration_metrics(configuration)

@mcp.tool(annotations=READ_ONLY, structured_output=True)
def calculate_efficiency(configuration: ConfigID) -> Efficiency:
    """Compute illustrative weighted efficiency index 0–100 for one configuration."""
    return core.calculate_efficiency(configuration)

@mcp.tool(annotations=READ_ONLY, structured_output=True)
def compare_configurations(candidate: ConfigID, reference: ConfigID) -> Comparison:
    """Compare two distinct configurations: candidate minus reference, plus time reduction."""
    return core.compare_configurations(candidate, reference)

if __name__ == "__main__":
    mcp.run(transport="stdio")
