import clientPromise from "@/lib/mongodb";

export async function GET(req) {
  const { searchParams } = new URL(req.url);

  const month = searchParams.get("month");
  const clientName = searchParams.get("client");
  const projectName = searchParams.get("project");
  const userName = searchParams.get("user");
  const status = searchParams.get("status");
  const taskType = searchParams.get("taskType");
  const priority = searchParams.get("priority");

  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB);

  const match = {};

  if (priority) match.priority = priority;
  if (status) match.currentStatus = status;
  if (taskType) match.taskType = taskType;
  if (userName) match.assignTo = userName;

  // ===== MONTH FILTER =====
  if (month) {
    const start = new Date(`${month}-01`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    match.createdAt = { $gte: start, $lt: end };
  }

  const billingData = await db.collection("Task").aggregate([

    { $match: match },

    // JOIN PROJECT
    {
      $lookup: {
        from: "Project",
        localField: "projectId",
        foreignField: "_id",
        as: "project"
      }
    },
    { $unwind: { path: "$project", preserveNullAndEmptyArrays: true } },

    // FILTER client + project after lookup
    {
      $match: {
        ...(clientName && { "project.clientName": clientName }),
        ...(projectName && { "project.name": projectName })
      }
    },

    // GROUPING
    {
      $group: {
        _id: {
          month: { $substr: ["$createdAt", 0, 7] },
          client: "$project.clientName",
          project: "$project.name"
        },

        totalTasks: { $sum: 1 },
        totalSegments: { $sum: { $ifNull: ["$segmentCount", 0] } },
        completedSegments: { $sum: { $ifNull: ["$completedSegments", 0] } },

        totalFiles: { $sum: { $ifNull: ["$fileCount", 0] } },
        completedFiles: { $sum: { $ifNull: ["$completedFiles", 0] } }
      }
    },

    {
      $project: {
        _id: 0,
        month: "$_id.month",
        client: "$_id.client",
        project: "$_id.project",
        totalTasks: 1,
        totalSegments: 1,
        completedSegments: 1,
        totalFiles: 1,
        completedFiles: 1
      }
    },

    { $sort: { month: -1 } }

  ]).toArray();

  return Response.json(billingData);
}
