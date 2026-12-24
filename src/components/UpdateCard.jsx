
import { useState } from "react";
import { CalendarDays, ArrowRight, Image as ImageIcon } from "lucide-react";
import "./UpdateCard.css";

export default function UpdateCard({ update, imageUrl }) {
    const [expanded, setExpanded] = useState(false);

    const title = update.title || "Academy Update";
    const content = update.content || "";
    const date = update.created_at
        ? new Date(update.created_at).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
        })
        : "Date unavailable";

    return (
        <article className="doa-update-card">
            <div className="doa-update-image">
                {imageUrl || update.image_url ? (
                    <img
                        src={imageUrl || update.image_url}
                        alt={update.title || 'Academy update'}
                        loading="lazy"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                ) : (
                    <div className="doa-update-image-placeholder">
                        <ImageIcon size={36} aria-hidden="true" />
                        <span>Update image</span>
                    </div>
                )}

                <span className="doa-update-tag">ACADEMY NEWS</span>
            </div>

            <div className="doa-update-body">
                <div className="doa-update-date">
                    <CalendarDays size={15} aria-hidden="true" />
                    <span>{date}</span>
                </div>

                <h3>{title}</h3>

                <p className={expanded ? "doa-update-content expanded" : "doa-update-content"}>
                    {content || "More information about this update will be available soon."}
                </p>
            </div>
        </article>
    );
}