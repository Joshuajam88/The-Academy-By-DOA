
import { useState } from "react";
import {
    ArrowLeft,
    Megaphone,
    BookOpen,
    Users,
    Clock3,
    GraduationCap,
} from "lucide-react";
import "./Classroom.css";

export default function Classroom({
    course,
    user,
    onBack,
    announcements = [],
    assignments = [],
    people = [],
}) {
    const [activeTab, setActiveTab] = useState("Stream");

    const tabs = [
        { name: "Stream", icon: Megaphone },
        { name: "Classwork", icon: BookOpen },
        { name: "People", icon: Users },
    ];

    return (
        <section className="doa-classroom">
            <header className="classroom-topbar">
                <button
                    type="button"
                    className="classroom-back-button"
                    onClick={onBack}
                >
                    <ArrowLeft size={18} />
                    Back to classes
                </button>

                <span className="classroom-brand">
                    <GraduationCap size={22} />
                    DOA Academy
                </span>
            </header>

            <div className="classroom-banner">
                <div>
                    <span className="classroom-eyebrow">
                        DOA ACADEMY CLASSROOM
                    </span>
                    <h1>{course?.title || "My Classroom"}</h1>
                    <p>
                        {course?.description ||
                            "Your learning materials, announcements, and assignments."}
                    </p>
                    {course?.instructor_name && (
                        <span className="classroom-instructor">
                            Instructor: {course.instructor_name}
                        </span>
                    )}
                </div>
            </div>

            <nav className="classroom-tabs" aria-label="Classroom sections">
                {tabs.map((tab) => {
                    const Icon = tab.icon;

                    return (
                        <button
                            key={tab.name}
                            type="button"
                            className={
                                activeTab === tab.name
                                    ? "classroom-tab active"
                                    : "classroom-tab"
                            }
                            onClick={() => setActiveTab(tab.name)}
                        >
                            <Icon size={18} />
                            {tab.name}
                        </button>
                    );
                })}
            </nav>

            <div className="classroom-content">
                {activeTab === "Stream" && (
                    <div className="classroom-stream">
                        <h2>Class announcements</h2>

                        {announcements.length ? (
                            announcements.map((announcement) => (
                                <article
                                    className="classroom-content-card"
                                    key={announcement.id}
                                >
                                    <div className="classroom-card-heading">
                                        <div className="classroom-avatar">
                                            {announcement.author_avatar ? (
                                                <img
                                                    src={announcement.author_avatar}
                                                    alt=""
                                                />
                                            ) : (
                                                <Megaphone size={20} />
                                            )}
                                        </div>
                                        <div>
                                            <h3>
                                                {announcement.author_name ||
                                                    "DOA Academy"}
                                            </h3>
                                            <p>
                                                {announcement.created_at
                                                    ? new Date(
                                                        announcement.created_at
                                                    ).toLocaleString()
                                                    : "Recently posted"}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="classroom-card-body">
                                        {announcement.content}
                                    </p>
                                </article>
                            ))
                        ) : (
                            <div className="classroom-empty-state">
                                <Megaphone size={30} />
                                <h3>No announcements yet</h3>
                                <p>
                                    New classroom announcements will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === "Classwork" && (
                    <div className="classroom-classwork">
                        <h2>Assignments and learning materials</h2>

                        {assignments.length ? (
                            assignments.map((assignment) => (
                                <article
                                    className="classroom-content-card classroom-assignment"
                                    key={assignment.id}
                                >
                                    <div className="classroom-assignment-icon">
                                        <BookOpen size={22} />
                                    </div>
                                    <div className="classroom-assignment-details">
                                        <h3>{assignment.title}</h3>
                                        <p>
                                            {assignment.description ||
                                                "No additional instructions provided."}
                                        </p>
                                        <span>
                                            {assignment.due_date
                                                ? `Due ${new Date(
                                                    assignment.due_date
                                                ).toLocaleDateString()}`
                                                : "No deadline specified"}
                                        </span>
                                    </div>
                                </article>
                            ))
                        ) : (
                            <div className="classroom-empty-state">
                                <BookOpen size={30} />
                                <h3>No classwork yet</h3>
                                <p>
                                    Assignments and learning materials will appear
                                    here when published.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === "People" && (
                    <div className="classroom-people">
                        <h2>Class members ({people.length})</h2>

                        {people.length ? (
                            people.map((person) => (
                                <article
                                    className="classroom-person"
                                    key={person.id || person.email}
                                >
                                    <div className="classroom-avatar">
                                        {person.avatar_url ? (
                                            <img
                                                src={person.avatar_url}
                                                alt=""
                                            />
                                        ) : (
                                            <Users size={20} />
                                        )}
                                    </div>
                                    <div>
                                        <h3>
                                            {person.full_name ||
                                                person.name ||
                                                "Academy member"}
                                        </h3>
                                        <p>{person.role || "Student"}</p>
                                    </div>
                                </article>
                            ))
                        ) : (
                            <div className="classroom-empty-state">
                                <Users size={30} />
                                <h3>Class directory</h3>
                                <p>
                                    Enrolled students and their available Google
                                    profile information will appear here once
                                    membership is connected.
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
