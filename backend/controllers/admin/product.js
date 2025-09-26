const pool = require("../../config/db");
const fs = require("fs").promises;
const path = require("path");

exports.addProduct = async (req, res) => {
  try {
    const { name, year, description, price, status } = req.body;

    // Validate required fields
    if (!name || !year || !price) {
      return res
        .status(400)
        .json({ error: "Name, year, and price are required" });
    }

    // Validate images
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "At least one image is required" });
    }
    if (req.files.length > 4) {
      return res.status(400).json({ error: "Maximum 4 images allowed" });
    }

    console.log(
      "Received files:",
      req.files.map((f) => f.filename) // ✅ multer filename’dan foydalanamiz
    );

    // Insert product
    const result = await pool.query(
      `INSERT INTO products (name, year, description, price, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        name,
        parseInt(year, 10),
        description || null,
        parseFloat(price),
        status || "available",
      ]
    );

    const product = result.rows[0];

    // Insert images
    const images = req.files.map((file) => `Uploads/${file.filename}`);

    for (const img of images) {
      await pool.query(
        `INSERT INTO images (product_id, image_url) VALUES ($1, $2)`,
        [product.id, img]
      );
    }

    res.json({ message: "Mahsulot qo‘shildi ✅", product, images });
  } catch (err) {
    console.error("Add product error:", err.message);
    res.status(500).json({ error: "Server xatosi: " + err.message });
  }
};
exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, year, description, price, status } = req.body;

  try {
    // Validate required fields
    if (!name || !year || !description || !price || !status) {
      return res.status(400).json({
        error:
          "All fields (name, year, description, price, status) are required",
      });
    }

    // Start a transaction
    await pool.query("BEGIN");

    // Fetch existing product
    const productResult = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [id]
    );
    if (productResult.rows.length === 0) {
      await pool.query("ROLLBACK");
      return res.status(404).json({ error: "Product not found" });
    }

    // Handle images
    let images = [];
    if (req.files && req.files.length > 0) {
      // New images uploaded, delete old images
      const oldImages = await pool.query(
        "SELECT image_url FROM images WHERE product_id = $1",
        [id]
      );
      for (const image of oldImages.rows) {
        const filePath = path.join(__dirname, "/uploads", image.image_url);
        try {
          await fs.unlink(filePath);
        } catch (err) {
          console.warn(
            `Failed to delete old image ${image.image_url}: ${err.message}`
          );
        }
      }
      await pool.query("DELETE FROM images WHERE product_id = $1", [id]);

      // Save new images
      images = req.files.map((file) => `uploads/${file.filename}`);
      for (const image_url of images) {
        if (!image_url) {
          await pool.query("ROLLBACK");
          throw new Error("Image filename is null");
        }
        await pool.query(
          "INSERT INTO images (product_id, image_url) VALUES ($1, $2)",
          [id, image_url]
        );
      }
    } else {
      // No new images, keep existing ones
      const oldImages = await pool.query(
        "SELECT image_url FROM images WHERE product_id = $1",
        [id]
      );
      images = oldImages.rows.map((row) => row.image_url);
    }

    // Update product
    const result = await pool.query(
      `
      UPDATE products 
      SET name = $1, year = $2, description = $3, price = $4, status = $5
      WHERE id = $6
      RETURNING *
      `,
      [name, year, description, price, status, id]
    );

    // Fetch updated images to include in response
    const updatedImages = await pool.query(
      "SELECT image_url FROM images WHERE product_id = $1",
      [id]
    );

    await pool.query("COMMIT");

    res.json({
      ...result.rows[0],
      images: updatedImages.rows.map((row) => row.image_url),
    });
  } catch (err) {
    await pool.query("ROLLBACK");
    console.error("Update product error:", err);
    res.status(500).json({ error: "Server error: " + err.message });
  }
};
exports.getSingleProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const productResult = await pool.query(
      "SELECT * FROM products WHERE id=$1",
      [id]
    );
    const product = productResult.rows[0];

    if (!product) {
      return res.status(404).json({ error: "Product topilmadi" });
    }

    const imagesResult = await pool.query(
      "SELECT image_url FROM images WHERE product_id=$1",
      [id]
    );

    product.images = imagesResult.rows.map((row) => row.image_url);

    res.json(product);
  } catch (err) {
    console.error("Get product error:", err.message);
    res.status(500).json({ error: "Server xatosi: " + err.message });
  }
};
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM products WHERE id=$1", [id]);

    await pool.query("DELETE FROM images WHERE product_id=$1", [id]);

    res.json({ message: "Mahsulot o'chirildi ✅" });
  } catch (err) {
    console.error("Delete product error:", err.message);
    res.status(500).json({ error: "Server xatosi: " + err.message });
  }
};
