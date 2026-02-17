

export default function SummaryCards({ summary }) {
  return (
    <div className="summary">
      <div className="card">Total Tasks: {summary.totalTasks}</div>
      <div className="card">Total Segments: {summary.totalSegments}</div>
      <div className="card">Completion Rate: {summary.completionRate}%</div>
      <div className="card">Active Users: {summary.activeUsers}</div>
    </div>
  );
}

