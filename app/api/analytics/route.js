

// ------------------------------------------------------------- --------------------------------------

import clientPromise from "@/lib/mongodb";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);

    const month = searchParams.get("month");
    const clientName = searchParams.get("client");
    const projectName = searchParams.get("project");
    const userName = searchParams.get("user");
    const status = searchParams.get("status");
    const taskType = searchParams.get("taskType");
    const search = searchParams.get("search");
    const priority = searchParams.get("priority");

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);

    const match = {};

    // ===== PRIORITY FILTER =====
    if (priority) match.priority = priority;

    // ===== MONTH FILTER =====
    if (month) {
      const start = new Date(`${month}-01`);
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      match.createdAt = { $gte: start, $lt: end };
    }

    if (status) match.currentStatus = status;
    if (taskType) match.taskType = taskType;
    if (userName) match.assignTo = userName; // still filtering by email

    // ===== SEARCH FILTER =====
    if (search) {
      match.$or = [
        { taskLabel: { $regex: search, $options: "i" } },
        { taskType: { $regex: search, $options: "i" } },
        { currentStatus: { $regex: search, $options: "i" } },
        { priority: { $regex: search, $options: "i" } }
      ];
    }

    // ===== AGGREGATION =====
    const tasks = await db.collection("Task").aggregate([
      { $match: match },

      // ===== JOIN PROJECT =====
      {
        $lookup: {
          from: "Project",
          localField: "projectId",
          foreignField: "_id",
          as: "project"
        }
      },
      { $unwind: { path: "$project", preserveNullAndEmptyArrays: true } },

      // ===== JOIN USER (EMAIL → NAME) =====
      {
        $lookup: {
          from: "User",
          localField: "assignTo",      // email in Task
          foreignField: "email",       // email in User
          as: "userData"
        }
      },
      { $unwind: { path: "$userData", preserveNullAndEmptyArrays: true } }

    ]).toArray();

    // ===== CLIENT + PROJECT FILTER (after lookup) =====
    const filtered = tasks.filter(task => {
      if (clientName && task.project?.clientName !== clientName) return false;
      if (projectName && task.project?.name !== projectName) return false;
      return true;
    });

    let totalTasks = filtered.length;
    let totalSegments = 0;
    let completedSegments = 0;
    const activeUsers = new Set();

    // ===== TABLE DATA =====
    const tableData = filtered.map(task => {

      totalSegments += task.segmentCount || 0;
      completedSegments += task.completedSegments || 0;

      if (task.userData?.name) {
        activeUsers.add(task.userData.name);
      }

      return {
        month: task.createdAt?.toISOString().slice(0, 7) || "",
        client: task.project?.clientName || "",
        project: task.project?.name || "",
        taskType: task.taskType || "",
        user: task.userData?.name || "",   // ✅ showing NAME instead of email
        segments: task.segmentCount || 0,
        completed: task.completedSegments || 0,
        status: task.currentStatus || "",
        priority: task.priority || "Low"
      };
    });

    const completionRate =
      totalSegments === 0
        ? 0
        : Math.round((completedSegments / totalSegments) * 100);

    return Response.json({
      summary: {
        totalTasks,
        totalSegments,
        completionRate,
        activeUsers: activeUsers.size
      },
      tableData
    });

  } catch (error) {
    console.error("Analytics API Error:", error);
    return Response.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}

