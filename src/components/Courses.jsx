
import { useEffect, useState } from 'react';
import { GraduationCap, BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';
import './Courses.css';

export default function Courses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadCourses() {
            if (!supabase) {
                setError('Course service is currently unavailable.');
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('courses')
                .select(
                    'id, title, description, thumbnail_url, instructor_name'
                )
                .eq('is_published', true)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Could not load courses:', error);
                setError('Unable to load courses. Please try again later.');
            } else {
                setCourses(data || []);
            }

            setLoading(false);
        }

        loadCourses();
    }, []);

    return (
        <section className="courses-section" id="courses">
            <div className="courses-heading">
                <span className="eyebrow">Learning Portal</span>
                <h2>Explore Our Courses</h2>
                <p>
                    Build practical skills for your business, career,
                    and professional growth.
                </p>
            </div>

            {loading ? (
                <p className="courses-message">Loading courses...</p>
            ) : error ? (
                <p className="courses-message">{error}</p>
            ) : courses.length === 0 ? (
                <div className="courses-empty">
                    <GraduationCap size={42} />
                    <h3>Courses are coming soon</h3>
                    <p>
                        New learning opportunities will appear here
                        when the academy publishes them.
                    </p>
                </div>
            ) : (
                <div className="courses-grid">
                    {courses.map((course) => (
                        <article className="course-card" key={course.id}>
                            {course.thumbnail_url ? (
                                <img
                                    className="course-thumbnail"
                                    src={course.thumbnail_url}
                                    alt={course.title}
                                />
                            ) : (
                                <div className="course-placeholder">
                                    <BookOpen size={42} />
                                </div>
                            )}

                            <div className="course-content">
                                <span className="course-label">DOA ACADEMY</span>
                                <h3>{course.title}</h3>
                                <p>
                                    {course.description ||
                                        'Practical learning for your professional growth.'}
                                </p>

                                {course.instructor_name && (
                                    <p className="course-instructor">
                                        Instructor: {course.instructor_name}
                                    </p>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
