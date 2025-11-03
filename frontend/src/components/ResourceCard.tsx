import React from 'react';

interface ResourceCardProps {
    title: string;
    author: string;
    materialType: string;
}

const ResourceCard: React.FC<ResourceCardProps> = ({ title, author, materialType }) => {
    return (
        <div className="resource-card">
            <h3>{title}</h3>
            <p>Author: {author}</p>
            <p>Material Type: {materialType}</p>
        </div>
    );
};

export default ResourceCard;