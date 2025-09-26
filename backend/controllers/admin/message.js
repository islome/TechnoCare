const pool = require("../../config/db");

exports.createMessage = async (req, res) => {
  try {
    const { recipient_id, content } = req.body;
    const sender_id = req.user.id; // token orqali keladi

    if (!recipient_id || !content?.trim()) {
      return res.status(400).json({
        success: false,
        error: "recipient_id and content are required",
      });
    }

    const result = await pool.query(
      "INSERT INTO messages (sender_id, recipient_id, content, sent_time) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [sender_id, recipient_id, content.trim()]
    );

    res.status(201).json({ success: true, message: result.rows[0] });
  } catch (err) {
    console.error("Error inserting message:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.getConversation = async (req, res) => {
  try {
    const { userId } = req.params; // suhbatlashayotgan odamning ID
    const currentUserId = req.user.id; // token orqali

    const result = await pool.query(
      `SELECT * FROM messages 
       WHERE (sender_id = $1 AND recipient_id = $2)
          OR (sender_id = $2 AND recipient_id = $1)
       ORDER BY sent_time ASC`,
      [currentUserId, userId]
    );

    res.json({ success: true, messages: result.rows });
  } catch (err) {
    console.error("Error fetching conversation:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.getMessageByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      "SELECT * FROM messages WHERE recipient_id = $1 ORDER BY sent_time ASC",
      [userId]
    );
    res.json({ success: true, messages: result.rows });
  } catch (err) {
    console.error("Error fetching messages:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.getAllNotifications = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT n.*, u.username FROM notifications n JOIN users u ON n.user_id = u.id ORDER BY n.created_at DESC"
    );
    res.json({ success: true, notifications: result.rows });
  } catch (err) {
    console.error("Error fetching notifications:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const result = await pool.query("DELETE FROM messages WHERE id = $1", [
      messageId,
    ]);
    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ success: false, error: "Message not found" });
    }
    res.json({ success: true, message: "Message deleted successfully" });
  } catch (err) {
    console.error("Error deleting message:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
};
