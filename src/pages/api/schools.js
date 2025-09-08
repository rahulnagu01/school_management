import { getConnection } from '../../lib/db';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary with env vars
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb', // Allow larger uploads
    },
  },
};

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { name, address, city, state, contact, email_id, image } = req.body;
      let imageUrl = null;

      if (image) {
        const uploadRes = await cloudinary.uploader.upload(image, {
          folder: 'schools',
        });
        imageUrl = uploadRes.secure_url;
      }

      const conn = await getConnection();
      await conn.execute(
        `INSERT INTO schools (name, address, city, state, contact, image, email_id) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, address, city, state, contact, imageUrl, email_id]
      );
      await conn.end();

      res.status(200).json({ success: true, image: imageUrl });
    } catch (error) {
      console.error("DB insert error:", error);
      res.status(500).json({ error: error.message });
    }
  } 
  
  else if (req.method === 'GET') {
  try {
      const conn = await getConnection();
      const [rows] = await conn.execute(
        'SELECT id, name, address, city, state, contact, image, email_id FROM schools'
      );
      await conn.end();
      res.status(200).json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  
  else if (req.method === 'DELETE') {
    try {
      const { id } = req.query;
      if (!id) {
        return res.status(400).json({ error: "School ID is required" });
      }

      const conn = await getConnection();
      await conn.execute('DELETE FROM schools WHERE id = ?', [id]);
      await conn.end();

      res.status(200).json({ success: true, message: "School deleted successfully" });
    } catch (error) {
      console.error("DB delete error:", error);
      res.status(500).json({ error: error.message });
    }
  } 
  
  else if (req.method === 'PUT') {
    try {
      const { id, name, address, city, state, contact, email_id, image } = req.body;
      if (!id) {
        return res.status(400).json({ error: "ID is required for update" });
      }

      const conn = await getConnection();

      // Fetch current record
      const [rows] = await conn.execute("SELECT * FROM schools WHERE id = ?", [id]);
      if (rows.length === 0) {
        return res.status(404).json({ error: "School not found" });
      }
      const current = rows[0];

      // Handle image: if base64 given → upload new, else keep old
      let imageUrl = current.image;
      if (image && image.startsWith("data:")) {
        const uploadRes = await cloudinary.uploader.upload(image, {
          folder: "schools",
        });
        imageUrl = uploadRes.secure_url;
      } else if (image) {
        imageUrl = image; // already a URL
      }

      // Update with new values or fallback to old ones
      await conn.execute(
        `UPDATE schools
         SET name = ?, address = ?, city = ?, state = ?, contact = ?, email_id = ?, image = ?
         WHERE id = ?`,
        [
          name ?? current.name,
          address ?? current.address,
          city ?? current.city,
          state ?? current.state,
          contact ?? current.contact,
          email_id ?? current.email_id,
          imageUrl,
          id,
        ]
      );

      await conn.end();
      res.status(200).json({ success: true, message: "School updated successfully" });
    } catch (error) {
      console.error("DB update error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  } 
  
  else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}




// import { getConnection } from '../../lib/db';
// import { v2 as cloudinary } from 'cloudinary';

// // Configure Cloudinary with env vars
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// export const config = {
//   api: {
//     bodyParser: {
//       sizeLimit: '10mb', // Allow larger uploads
//     },
//   },
// };

// export default async function handler(req, res) {
//   if (req.method === 'POST') {
//     try {
//       const { name, address, city, state, contact, email_id, image } = req.body;

//       let imageUrl = null;

//       // If frontend sent base64 data, upload to Cloudinary
//       if (image) {
//         const uploadRes = await cloudinary.uploader.upload(image, {
//           folder: 'schools',
//         });
//         imageUrl = uploadRes.secure_url;
//       }

//       // Insert into DB
//       const conn = await getConnection();
//       await conn.execute(
//         'INSERT INTO schools (name, address, city, state, contact, image, email_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
//         [name, address, city, state, contact, imageUrl, email_id]
//       );
//       await conn.end();

//       res.status(200).json({ success: true, image: imageUrl });
//     } catch (error) {
//       console.error("DB insert error:", error);
//       res.status(500).json({ error: error.message });
//     }
//   } else if (req.method === 'GET') {
//     try {
//       const conn = await getConnection();
//       const [rows] = await conn.execute('SELECT id, name, address, city, image FROM schools');
//       await conn.end();
//       res.status(200).json(rows);
//     } catch (error) {
//       res.status(500).json({ error: error.message });
//     }
//   } else {
//     res.status(405).json({ error: 'Method not allowed' });
//   }
// }



// else if (req.method === 'DELETE') {
//     try {
//       const { id } = req.query; // get school id from query

//       if (!id) {
//         return res.status(400).json({ error: "School ID is required" });
//       }

//       const conn = await getConnection();
//       await conn.execute('DELETE FROM schools WHERE id = ?', [id]);
//       await conn.end();

//       res.status(200).json({ success: true, message: "School deleted successfully" });
//     } catch (error) {
//       console.error("DB delete error:", error);
//       res.status(500).json({ error: error.message });
//     }
//   }