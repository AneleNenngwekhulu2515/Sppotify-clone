// src/components/AlbumItem.jsx
import { Link } from 'react-router-dom';

const AlbumItem = ({ id, image, name, desc, setHoverColor }) => {
  console.log('AlbumItem: Rendering album:', { id, name, image });

  return (
    <Link to={`/album/${id}`} className="block">
      <div className="p-4 rounded hover:bg-[#ffffff2b]">
        <img
          className="w-full rounded mb-2"
          src={image}
          alt={name}
          onError={(e) => {
            console.error('AlbumItem: Image load failed for URL:', e.target.src);
            e.target.src = 'https://via.placeholder.com/192';
          }}
        />
        <p className="text-white font-bold truncate">{name}</p>
        <p className="text-gray-400 text-sm truncate">{desc}</p>
      </div>
    </Link>
  );
};

export default AlbumItem;