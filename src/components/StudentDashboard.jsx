
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./StudentDashboard.css";
import {
    House,
    BookOpen,
    Folder,
    ClipboardList,
    Settings,
    LogOut,
    GraduationCap,
    ChevronDown,
    ChevronRight,
    Megaphone,
    Users,
    Bell,
    Search,
    ArrowRight,
    CheckCircle2,
    Clock3,
    UserRound,
    Menu,
    X,
    LayoutDashboard,
    CircleHelp,
    BookMarked,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

const CLASS_TITLE = "The Academy By DOA Cohort 1";

export default function StudentDashboard({ user, onSignOut, onHome }) {
    const [activeView, setActiveView] = useState("Home");
    const [enrolledExpanded, setEnrolledExpanded] = useState(true);
    const [activeTab, setActiveTab] = useState("Stream");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [enrollment, setEnrollment] = useState(null);
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const course = selectedCourse || courses[0] || null;
    const [submissions, setSubmissions] = useState([]);
    const [submissionText, setSubmissionText] = useState('');
    const [submissionFileUrl, setSubmissionFileUrl] = useState('');
    const [submissionLoading, setSubmissionLoading] = useState(false);
    const [submissionMessage, setSubmissionMessage] = useState('');
    const [submissionRefresh, setSubmissionRefresh] = useState(0);
    const [loading, setLoading] = useState(true);
    const [courseLoading, setCourseLoading] = useState(true);
    const [error, setError] = useState("");
    const [courseError, setCourseError] = useState("");

    const name =
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.email?.split("@")[0] ||
        "Student";

    const avatar =
        user?.user_metadata?.avatar_url ||
        user?.user_metadata?.picture ||
        "";

    useEffect(() => {
        let active = true;

        async function loadEnrollment() {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            const { data, error: fetchError } = await supabase
                .from("students")
                .select("id, full_name, email, program, created_at")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();

            if (!active) return;

            if (fetchError) {
                console.error("Could not load enrollment:", fetchError);
                setError("Your enrollment details could not be loaded.");
            } else {
                setEnrollment(data);
            }

            setLoading(false);
        }

        loadEnrollment();

        return () => {
            active = false;
        };
    }, [user?.id]);

    useEffect(() => {
        let active = true;

        async function loadCourses() {
            if (!user?.id) {
                setCourseLoading(false);
                return;
            }

            setCourseLoading(true);
            setCourseError('');

            const { data, error: fetchError } = await supabase
                .from('courses')
                .select(`
                id,
                title,
                description,
                thumbnail_url,
                instructor_name,
                created_at,
                published_at
            `)
                .eq('is_published', true)
                .order('published_at', { ascending: false, nullsFirst: false });

            if (!active) return;

            if (fetchError) {
                console.error('Could not load courses:', fetchError);
                setCourseError(fetchError.message);
            } else {
                console.log('Published courses received:', data);
                setCourses(data || []);
            }

            setCourseLoading(false);
        }

        loadCourses();

        return () => {
            active = false;
        };
    }, [user?.id]);

    useEffect(() => {
        let active = true;

        async function loadSubmissions() {
            if (!user?.id) return;

            const { data, error: fetchError } = await supabase
                .from('course_submissions')
                .select(`
                id,
                course_id,
                student_id,
                student_name,
                student_email,
                submission_text,
                file_url,
                status,
                created_at,
                courses(title)
            `)
                .eq('student_id', user.id)
                .order('created_at', { ascending: false });

            if (!active) return;

            if (fetchError) {
                console.error('Could not load submissions:', fetchError);
            } else {
                setSubmissions(data || []);
            }
        }

        loadSubmissions();

        return () => {
            async function handleCourseSubmission(e) {
                e.preventDefault();

                setSubmissionMessage('');

                if (!user?.id || !selectedCourse) {
                    setSubmissionMessage('Please sign in and select a course.');
                    return;
                }

                const text = submissionText.trim();
                const fileUrl = submissionFileUrl.trim();

                if (!text && !fileUrl) {
                    setSubmissionMessage('Please enter your work or provide a file link.');
                    return;
                }

                setSubmissionLoading(true);

                const studentName =
                    enrollment?.full_name ||
                    user.user_metadata?.full_name ||
                    '';

                const { data, error: insertError } = await supabase
                    .from('course_submissions')
                    .insert({
                        course_id: selectedCourse.id,
                        student_id: user.id,
                        student_name: studentName,
                        student_email: user.email,
                        submission_text: text || null,
                        file_url: fileUrl || null,
                    })
                    .select('id')
                    .single();

                if (insertError) {
                    console.error('Submission error:', insertError);
                    setSubmissionMessage(
                        'Your work could not be submitted. Please try again.'
                    );
                    setSubmissionLoading(false);
                    return;
                }

                const { error: emailError } = await supabase.functions.invoke(
                    'send-registration-email',
                    {
                        body: {
                            action: 'course_submission',
                            submissionId: data.id,
                        },
                    }
                );

                setSubmissionText('');
                setSubmissionFileUrl('');
                setSubmissionRefresh((previous) => previous + 1);

                if (emailError) {
                    console.error('Submission email error:', emailError);
                    setSubmissionMessage(
                        'Your work was saved, but the Academy email notification failed.'
                    );
                } else {
                    setSubmissionMessage(
                        'Your work was submitted successfully and the Academy was notified.'
                    );
                }

                setSubmissionLoading(false);
            }
        };
    }, [user?.id, submissionRefresh]);

    function openView(view) {
        setActiveView(view);
        setMobileMenuOpen(false);
    }

    function openClassroom(tab = "Stream") {
        setActiveTab(tab);
        openView("Classroom");
    }

    function renderAvatar(size = "normal") {
        return avatar ? (
            <img
                className={`portal-avatar ${size === "small" ? "portal-avatar-small" : ""}`}
                src={avatar}
                alt={`${name}'s profile`}
                referrerPolicy="no-referrer"
            />
        ) : (
            <div
                className={`portal-avatar portal-avatar-fallback ${size === "small" ? "portal-avatar-small" : ""
                    }`}
                aria-label="Profile placeholder"
            >
                <UserRound size={size === "small" ? 18 : 25} />
            </div>
        );
    }

    function SidebarContent() {
        return (
            <>
                <div className="portal-brand">
                    <div className="portal-brand-mark">
                        <GraduationCap size={28} />
                    </div>
                    <div className="portal-brand-copy">
                        <strong>The Academy By DOA</strong>
                        <span>Grow the Mind. Build the Future.</span>
                    </div>
                </div>

                <nav className="portal-navigation" aria-label="Student navigation">
                    <button
                        type="button"
                        className={`portal-nav-item ${activeView === "Home" ? "active" : ""}`}
                        onClick={() => openView("Home")}
                    >
                        <House size={19} />
                        <span className="portal-nav-copy">
                            <strong>Home</strong>
                            <small>Your dashboard overview</small>
                        </span>
                    </button>

                    <button
                        type="button"
                        className={`portal-nav-item portal-folder-button ${activeView === "To-do" || activeView === "Classroom" ? "active-folder" : ""
                            }`}
                        onClick={() => setEnrolledExpanded((expanded) => !expanded)}
                        aria-expanded={enrolledExpanded}
                    >
                        <BookOpen size={19} />
                        <span className="portal-nav-copy">
                            <strong>Enrolled</strong>
                            <small>Your learning space</small>
                        </span>
                        {enrolledExpanded ? (
                            <ChevronDown className="portal-folder-chevron" size={18} />
                        ) : (
                            <ChevronRight className="portal-folder-chevron" size={18} />
                        )}
                    </button>

                    {enrolledExpanded && (
                        <div className="portal-subnavigation">
                            <button
                                type="button"
                                className={`portal-subnav-item ${activeView === "To-do" ? "active" : ""}`}
                                onClick={() => openView("To-do")}
                            >
                                <ClipboardList size={19} />
                                <span>To-do</span>
                            </button>

                            <button
                                type="button"
                                className={`portal-subnav-item ${activeView === "Classroom" ? "active" : ""
                                    }`}
                                onClick={() => openClassroom("Stream")}
                            >
                                <BookOpen size={19} />
                                <span>{CLASS_TITLE}</span>
                            </button>
                        </div>
                    )}

                    <div className="portal-nav-divider" />

                    <button
                        type="button"
                        className={`portal-nav-item ${activeView === "Settings" ? "active" : ""}`}
                        onClick={() => openView("Settings")}
                    >
                        <Settings size={19} />
                        <span className="portal-nav-copy">
                            <strong>Settings</strong>
                            <small>Account preferences</small>
                        </span>
                    </button>
                </nav>

                <div className="portal-sidebar-bottom">
                    <div className="portal-sidebar-promo">
                        <BookMarked size={25} />
                        <strong>Better Skills.<br />Bigger Opportunities.</strong>
                        <span>A Brighter Future.</span>
                    </div>

                    <button className="portal-sidebar-link" type="button" onClick={onHome}>
                        <LayoutDashboard size={17} />
                        Return to website
                    </button>

                    <button className="portal-sidebar-link portal-signout" type="button" onClick={onSignOut}>
                        <LogOut size={17} />
                        Sign out
                    </button>
                </div>
            </>
        );
    }

    function PageHeader({ eyebrow, title, description }) {
        return (
            <div className="portal-page-heading">
                {eyebrow && <span className="portal-eyebrow">{eyebrow}</span>}
                <h1>{title}</h1>
                {description && <p>{description}</p>}
            </div>
        );
    }

    function renderHome() {
        return (
            <>
                <section className="portal-welcome-banner">
                    <div className="portal-welcome-copy">
                        <span className="portal-eyebrow portal-eyebrow-light">
                            STUDENT LEARNING PORTAL
                        </span>
                        <h1>Welcome back, {name}!</h1>
                        <p>
                            Keep growing, keep learning, and take the next step toward your
                            professional future.
                        </p>
                        <button
                            type="button"
                            className="portal-primary-button"
                            onClick={() => openClassroom("Stream")}
                        >
                            Open my classroom <ArrowRight size={17} />
                        </button>
                    </div>
                    <div className="portal-welcome-icon">
                        <GraduationCap size={76} strokeWidth={1.4} />
                    </div>
                    <div className="portal-banner-decoration portal-banner-decoration-one" />
                    <div className="portal-banner-decoration portal-banner-decoration-two" />
                </section>

                <div className="portal-section-heading">
                    <div>
                        <h2>Your learning overview</h2>
                        <p>Everything you need to continue your journey.</p>
                    </div>
                </div>

                <div className="portal-stat-grid">
                    <article className="portal-stat-card">
                        <div className="portal-stat-icon portal-stat-green">
                            <BookOpen size={23} />
                        </div>
                        <span>My classroom</span>
                        <strong>{course ? "1" : "—"}</strong>
                        <small>{course ? "Published Cohort 1" : "Classroom not yet published"}</small>
                    </article>

                    <article className="portal-stat-card">
                        <div className="portal-stat-icon portal-stat-orange">
                            <ClipboardList size={23} />
                        </div>
                        <span>Assignments</span>
                        <strong>—</strong>
                        <small>Assignment data not connected yet</small>
                    </article>

                    <article className="portal-stat-card">
                        <div className="portal-stat-icon portal-stat-gold">
                            <CheckCircle2 size={23} />
                        </div>
                        <span>Completed</span>
                        <strong>—</strong>
                        <small>Submission tracking not connected yet</small>
                    </article>
                </div>

                <div className="portal-home-columns">
                    <section className="portal-panel portal-featured-class">
                        <div className="portal-panel-heading">
                            <div>
                                <span className="portal-eyebrow">YOUR CLASSROOM</span>
                                <h2>{CLASS_TITLE}</h2>
                            </div>
                            <span className="portal-round-icon"><GraduationCap size={22} /></span>
                        </div>

                        {courseLoading ? (
                            <p className="portal-muted"><LoaderCircle size={17} className="portal-spin" /> Checking classroom...</p>
                        ) : course ? (
                            <>
                                {course.thumbnail_url && (
                                    <img
                                        className="portal-featured-image"
                                        src={course.thumbnail_url}
                                        alt=""
                                    />
                                )}
                                <p className="portal-muted">
                                    {course.description || "Your classroom for announcements, learning materials, and classwork."}
                                </p>
                                <div className="portal-class-meta">
                                    <span><Users size={16} /> Cohort 1</span>
                                    <span><GraduationCap size={16} /> {course.instructor_name || "DOA Academy Team"}</span>
                                </div>
                                <button
                                    type="button"
                                    className="portal-primary-button"
                                    onClick={() => openClassroom("Stream")}
                                >
                                    Enter classroom <ArrowRight size={17} />
                                </button>
                            </>
                        ) : (
                            <div className="portal-empty-state portal-empty-compact">
                                <BookOpen size={28} />
                                <h3>Classroom not available yet</h3>
                                <p>
                                    {courseError ||
                                        "Cohort 1 will appear here once its course is published in the academy portal."}
                                </p>
                            </div>
                        )}
                    </section>

                    <section className="portal-panel portal-quick-panel">
                        <div className="portal-panel-heading">
                            <div>
                                <span className="portal-eyebrow">SHORTCUTS</span>
                                <h2>Quick actions</h2>
                            </div>
                        </div>

                        <button className="portal-quick-action" type="button" onClick={() => openView("To-do")}>
                            <span className="portal-quick-icon portal-quick-orange"><ClipboardList size={19} /></span>
                            <span><strong>View To-do</strong><small>Assignments and deadlines</small></span>
                            <ArrowRight size={18} />
                        </button>

                        <button className="portal-quick-action" type="button" onClick={() => openClassroom("Classwork")}>
                            <span className="portal-quick-icon portal-quick-green"><BookOpen size={19} /></span>
                            <span><strong>Open Classwork</strong><small>Learning materials</small></span>
                            <ArrowRight size={18} />
                        </button>

                        <button className="portal-quick-action" type="button" onClick={() => openClassroom("People")}>
                            <span className="portal-quick-icon portal-quick-dark"><Users size={19} /></span>
                            <span><strong>View People</strong><small>Class directory</small></span>
                            <ArrowRight size={18} />
                        </button>
                    </section>
                </div>

                <div className="portal-home-columns portal-home-bottom">
                    <section className="portal-panel">
                        <div className="portal-panel-heading">
                            <div>
                                <span className="portal-eyebrow">YOUR ACCOUNT</span>
                                <h2>Enrollment details</h2>
                            </div>
                            <BookMarked size={22} />
                        </div>

                        {loading ? (
                            <p className="portal-muted"><LoaderCircle size={17} className="portal-spin" /> Loading enrollment...</p>
                        ) : error ? (
                            <p className="portal-error"><AlertCircle size={17} /> {error}</p>
                        ) : enrollment ? (
                            <div className="portal-detail-list">
                                <div><span>Registered name</span><strong>{enrollment.full_name || name}</strong></div>
                                <div><span>Program</span><strong>{enrollment.program || "Not specified"}</strong></div>
                                <div><span>Registration date</span><strong>{enrollment.created_at ? new Date(enrollment.created_at).toLocaleDateString() : "Not available"}</strong></div>
                            </div>
                        ) : (
                            <div className="portal-empty-state portal-empty-compact">
                                <GraduationCap size={25} />
                                <h3>No enrollment record found</h3>
                                <p>If you have registered, contact the academy to check your student record.</p>
                            </div>
                        )}
                    </section>

                    <section className="portal-panel portal-progress-panel">
                        <div className="portal-panel-heading">
                            <div>
                                <span className="portal-eyebrow">KEEP MOVING FORWARD</span>
                                <h2>Your progress</h2>
                            </div>
                            <CheckCircle2 size={22} />
                        </div>
                        <div className="portal-progress-message">
                            <div className="portal-progress-ring"><span>—</span></div>
                            <div>
                                <strong>You're on your way!</strong>
                                <p>Your assignment progress will appear here when submissions are connected.</p>
                            </div>
                        </div>
                        <button type="button" className="portal-text-button" onClick={() => openView("To-do")}>
                            Explore To-do <ArrowRight size={16} />
                        </button>
                    </section>
                </div>
            </>
        );
    }

    function renderClassroom() {
        return (
            <>
                <div className="portal-classroom-topline">
                    <button type="button" className="portal-back-button" onClick={() => openView("Home")}>
                        <ChevronRight size={17} className="portal-back-arrow" /> Back to dashboard
                    </button>
                    <div className="portal-classroom-top-actions">
                        <button type="button" className="portal-icon-button" aria-label="Help" title="Help">
                            <CircleHelp size={20} />
                        </button>
                        <button type="button" className="portal-icon-button" aria-label="Notifications" title="Notifications">
                            <Bell size={20} />
                        </button>
                        {renderAvatar("small")}
                    </div>
                </div>

                <section className="portal-classroom-banner">
                    <div className="portal-classroom-banner-copy">
                        <span className="portal-eyebrow portal-eyebrow-light">DOA ACADEMY CLASSROOM</span>
                        <h1>{course?.title || CLASS_TITLE}</h1>
                        <p>{course?.description || "Professional Foundations · Build Skills · Create Opportunities"}</p>
                        <span className="portal-class-instructor">
                            {course?.instructor_name || "The Academy By DOA"}
                        </span>
                    </div>
                    <div className="portal-classroom-banner-symbol"><BookOpen size={57} /></div>
                    <div className="portal-banner-decoration portal-banner-decoration-one" />
                    <div className="portal-banner-decoration portal-banner-decoration-two" />
                </section>

                <nav className="portal-classroom-tabs" aria-label="Classroom sections">
                    {[
                        { name: "Stream", icon: Megaphone },
                        { name: "Classwork", icon: BookOpen },
                        { name: "People", icon: Users },
                    ].map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.name}
                                type="button"
                                className={`portal-classroom-tab ${activeTab === tab.name ? "active" : ""}`}
                                onClick={() => setActiveTab(tab.name)}
                            >
                                <Icon size={21} />
                                <span>{tab.name}</span>
                            </button>
                        );
                    })}
                </nav>

                {activeTab === "Stream" && (
                    <div className="portal-classroom-grid">
                        <div className="portal-classroom-left">
                            <section className="portal-panel portal-about-class">
                                <h2>About this class</h2>
                                <p>{course?.description || "Welcome to The Academy By DOA Cohort 1. This is your learning space for classroom announcements, classwork, and professional development."}</p>
                                <div className="portal-info-row">
                                    <UserRound size={19} />
                                    <div><strong>Teacher</strong><span>{course?.instructor_name || "DOA Academy Team"}</span></div>
                                </div>
                                <div className="portal-info-row">
                                    <GraduationCap size={19} />
                                    <div><strong>Program</strong><span>{enrollment?.program || "Professional Foundations"}</span></div>
                                </div>
                            </section>

                            <section className="portal-panel portal-upcoming-panel">
                                <h2><Clock3 size={20} /> Upcoming work</h2>
                                <p className="portal-muted">Assignment deadlines will appear here when classwork is connected.</p>
                                <button type="button" className="portal-text-button" onClick={() => setActiveTab("Classwork")}>
                                    View classwork <ArrowRight size={16} />
                                </button>
                            </section>
                        </div>

                        <div className="portal-stream-column">
                            <section className="portal-share-prompt">
                                {renderAvatar("small")}
                                <div>
                                    <strong>Class stream</strong>
                                    <span>Announcements from the academy will appear here.</span>
                                </div>
                                <Megaphone size={21} />
                            </section>

                            <section className="portal-panel portal-empty-stream">
                                <div className="portal-empty-illustration"><Megaphone size={30} /></div>
                                <h2>No announcements yet</h2>
                                <p>When the academy publishes a classroom announcement, it will appear here.</p>
                            </section>
                        </div>

                        <div className="portal-classroom-right">
                            <section className="portal-panel">
                                <div className="portal-panel-heading"><h2>Quick actions</h2></div>
                                <button className="portal-quick-action" type="button" onClick={() => openView("To-do")}>
                                    <span className="portal-quick-icon portal-quick-orange"><ClipboardList size={18} /></span>
                                    <span><strong>View To-do</strong><small>Assignments and deadlines</small></span>
                                    <ArrowRight size={17} />
                                </button>
                                <button className="portal-quick-action" type="button" onClick={() => setActiveTab("Classwork")}>
                                    <span className="portal-quick-icon portal-quick-green"><BookOpen size={18} /></span>
                                    <span><strong>Open Classwork</strong><small>Learning materials</small></span>
                                    <ArrowRight size={17} />
                                </button>
                                <button className="portal-quick-action" type="button" onClick={() => setActiveTab("People")}>
                                    <span className="portal-quick-icon portal-quick-dark"><Users size={18} /></span>
                                    <span><strong>View People</strong><small>Class directory</small></span>
                                    <ArrowRight size={17} />
                                </button>
                            </section>
                            <section className="portal-panel portal-small-note">
                                <h2>Learning together</h2>
                                <p>Grow your skills, share ideas, and keep building your future.</p>
                            </section>
                        </div>
                    </div>
                )}

                {activeTab === "Classwork" && (
                    <section className="portal-panel portal-tab-content">
                        <div className="portal-panel-heading">
                            <div><span className="portal-eyebrow">LEARNING MATERIALS</span><h2>Classwork</h2></div>
                            <BookOpen size={24} />
                        </div>
                        <div className="student-course-list">
                            {courseLoading ? (
                                <p>Loading published courses...</p>
                            ) : courseError ? (
                                <p>{courseError}</p>
                            ) : courses.length === 0 ? (
                                <p>No published courses are available yet.</p>
                            ) : (
                                <div className="student-assignment-folders">
                                    {courses.map((item) => (
                                        <article
                                            className={`student-assignment-folder ${selectedCourse?.id === item.id ? 'selected' : ''
                                                }`}
                                            key={item.id}
                                            onClick={() => setSelectedCourse(item)}
                                            role="button"
                                            tabIndex={0}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    setSelectedCourse(item);
                                                }
                                            }}
                                        >
                                            <div className="assignment-folder-icon">
                                                <Folder size={30} />
                                            </div>

                                            <div className="assignment-folder-info">
                                                <h3>{item.title}</h3>

                                                <p>
                                                    Published:{' '}
                                                    {item.published_at
                                                        ? new Date(item.published_at).toLocaleDateString()
                                                        : 'Publication date unavailable'}
                                                </p>
                                            </div>

                                            <ChevronRight size={20} />
                                        </article>
                                    ))}
                                </div>
                            )}

                            {selectedCourse && (
                                <section className="student-course-detail">
                                    <h2>{selectedCourse.title}</h2>

                                    <p>
                                        {selectedCourse.description ||
                                            'Your instructor has not added course instructions yet.'}
                                    </p>

                                    <p>
                                        Instructor: {selectedCourse.instructor_name || 'The Academy By DOA'}
                                    </p>

                                    <form onSubmit={handleCourseSubmission}>
                                        <h3>Submit your work</h3>

                                        <label htmlFor="submissionText">Your answers or assignment</label>
                                        <textarea
                                            id="submissionText"
                                            value={submissionText}
                                            onChange={(e) => setSubmissionText(e.target.value)}
                                            placeholder="Write your answers or assignment here..."
                                            rows={6}
                                        />

                                        <label htmlFor="submissionFileUrl">Link to your work (optional)</label>
                                        <input
                                            id="submissionFileUrl"
                                            type="url"
                                            value={submissionFileUrl}
                                            onChange={(e) => setSubmissionFileUrl(e.target.value)}
                                            placeholder="Paste a Google Drive or other file link"
                                        />

                                        <button type="submit" disabled={submissionLoading}>
                                            {submissionLoading ? 'Submitting...' : 'Submit work'}
                                        </button>

                                        {submissionMessage && (
                                            <p role="status">{submissionMessage}</p>
                                        )}
                                    </form>
                                </section>
                            )}
                        </div>
                    </section>
                )}

                {activeTab === "People" && (
                    <section className="portal-panel portal-tab-content">
                        <div className="portal-panel-heading">
                            <div><span className="portal-eyebrow">COHORT DIRECTORY</span><h2>People</h2></div>
                            <Users size={24} />
                        </div>
                        <div className="portal-person-row">
                            {renderAvatar("small")}
                            <div><strong>{name}</strong><span>{user?.email || "Signed-in account"} · You</span></div>
                        </div>
                        <div className="portal-empty-state">
                            <Users size={35} />
                            <h3>Class directory connection needed</h3>
                            <p>Only students and instructors assigned to this cohort will be listed here. The class membership data has not been connected yet.</p>
                        </div>
                    </section>
                )}
            </>
        );
    }

    function renderTodo() {
        return (
            <>
                <PageHeader
                    eyebrow="STAY ON TRACK"
                    title="To-do"
                    description="Keep track of your assignments, due dates, and submitted work."
                />
                <section className="portal-panel portal-tab-content">
                    <div className="portal-panel-heading">
                        <div><h2>Your assignments</h2><p>Current and past work</p></div>
                        <ClipboardList size={25} />
                    </div>
                    <div className="portal-empty-state">
                        <CheckCircle2 size={36} />
                        <h3>No assignments to show yet</h3>
                        <p>When assignments and submission status are connected, you'll see upcoming, completed, and missing work here.</p>
                        <button type="button" className="portal-primary-button" onClick={() => openClassroom("Classwork")}>
                            Go to Classwork <ArrowRight size={17} />
                        </button>
                    </div>
                </section>
            </>
        );
    }

    function renderSettings() {
        return (
            <>
                <PageHeader
                    eyebrow="YOUR ACCOUNT"
                    title="Settings"
                    description="Review your account information and student profile."
                />
                <section className="portal-panel portal-settings-card">
                    <div className="portal-settings-profile">
                        {renderAvatar()}
                        <div><h2>{name}</h2><p>{user?.email || "No email available"}</p><span className="portal-status-chip">Signed-in student</span></div>
                    </div>
                    <div className="portal-detail-list">
                        <div><span>Full name</span><strong>{name}</strong></div>
                        <div><span>Email address</span><strong>{user?.email || "Not available"}</strong></div>
                        <div><span>Program</span><strong>{enrollment?.program || "Not linked to an enrollment"}</strong></div>
                    </div>
                    <p className="portal-muted portal-settings-note">
                        Profile details are provided by your signed-in account. Account changes and cohort membership management are not available from this screen yet.
                    </p>
                    <button type="button" className="portal-outline-button" onClick={onSignOut}>
                        <LogOut size={17} /> Sign out
                    </button>
                </section>
            </>
        );
    }

    return (
        <section className="student-dashboard">
            <button
                type="button"
                className="portal-mobile-menu-button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {mobileMenuOpen && (
                <button
                    type="button"
                    className="portal-mobile-backdrop"
                    aria-label="Close navigation"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            <aside className={`portal-sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
                <SidebarContent />
            </aside>

            <main className="portal-main">
                <header className="portal-topbar">
                    <div className="portal-topbar-search">
                        <Search size={18} />
                        <span>{activeView === "Classroom" ? CLASS_TITLE : "Your learning space"}</span>
                    </div>
                    <div className="portal-topbar-user">
                        <span className="portal-topbar-greeting">Welcome, {name}</span>
                        {renderAvatar("small")}
                    </div>
                </header>

                <div className="portal-page-content">
                    {activeView === "Home" && renderHome()}
                    {activeView === "Classroom" && renderClassroom()}
                    {activeView === "To-do" && renderTodo()}
                    {activeView === "Settings" && renderSettings()}
                </div>

                <footer className="portal-footer">
                    <span>The Academy By DOA</span>
                    <span>Grow the Mind. Build the Future.</span>
                </footer>
            </main>
        </section>
    );
}
