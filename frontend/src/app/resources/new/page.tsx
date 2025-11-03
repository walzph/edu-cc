'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { resourceApi, uploadApi } from '../../../services/api';
import { MaterialType, Subject, GradeLevel } from '../../../types';

export default function NewResourcePage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [uploading, setUploading] = useState(false);
    const [resourceData, setResourceData] = useState({
        title: '',
        description: '',
        fileUrl: '',
        materialType: '' as MaterialType,
        subject: '' as Subject,
        gradeLevel: '' as GradeLevel,
        keywords: [] as string[],
    });
    const [file, setFile] = useState<File | null>(null);
    const [resourceId, setResourceId] = useState<number | null>(null);

    // Step 1: File Upload
    const handleFileUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;

        setUploading(true);
        try {
            const result = await uploadApi.uploadFile(file);
            setResourceData({ ...resourceData, fileUrl: result.file.url });
            setStep(2);
        } catch (error) {
            console.error('Upload error:', error);
            alert('Failed to upload file');
        } finally {
            setUploading(false);
        }
    };

    // Step 2: Metadata Form
    const handleMetadataSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setUploading(true);
        try {
            const result = await resourceApi.create(resourceData);
            setResourceId(result.resource.id);
            setStep(3);
        } catch (error) {
            console.error('Create resource error:', error);
            alert('Failed to create resource');
        } finally {
            setUploading(false);
        }
    };

    // Step 3: Confirmation and Publish
    const handlePublish = async () => {
        if (!resourceId) return;

        setUploading(true);
        try {
            await resourceApi.publish(resourceId, true);
            alert('Resource published successfully!');
            router.push(`/resources/${resourceId}`);
        } catch (error) {
            console.error('Publish error:', error);
            alert('Failed to publish resource');
        } finally {
            setUploading(false);
        }
    };

    const handleSaveAsDraft = () => {
        alert('Resource saved as draft');
        router.push('/profile');
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-3xl mx-auto px-4">
                <h1 className="text-3xl font-bold mb-8">Upload New Resource</h1>

                {/* Progress Steps */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div className={`flex-1 ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                            <div className="flex items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-300'
                                }`}>1</div>
                                <span className="ml-2">Upload File</span>
                            </div>
                        </div>
                        <div className={`flex-1 ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                            <div className="flex items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-300'
                                }`}>2</div>
                                <span className="ml-2">Add Metadata</span>
                            </div>
                        </div>
                        <div className={`flex-1 ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
                            <div className="flex items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-300'
                                }`}>3</div>
                                <span className="ml-2">Confirm & Publish</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Step 1: File Upload */}
                {step === 1 && (
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-xl font-semibold mb-4">Step 1: Upload Your File</h2>
                        <form onSubmit={handleFileUpload}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">
                                    Select File
                                </label>
                                <input
                                    type="file"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="w-full border rounded px-3 py-2"
                                    required
                                />
                                <p className="text-sm text-gray-500 mt-2">
                                    Accepted formats: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, Images, Videos, etc.
                                </p>
                            </div>
                            <button
                                type="submit"
                                disabled={!file || uploading}
                                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
                            >
                                {uploading ? 'Uploading...' : 'Next'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 2: Metadata */}
                {step === 2 && (
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-xl font-semibold mb-4">Step 2: Add Resource Metadata</h2>
                        <form onSubmit={handleMetadataSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Title *</label>
                                <input
                                    type="text"
                                    value={resourceData.title}
                                    onChange={(e) => setResourceData({ ...resourceData, title: e.target.value })}
                                    className="w-full border rounded px-3 py-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Description *</label>
                                <textarea
                                    value={resourceData.description}
                                    onChange={(e) => setResourceData({ ...resourceData, description: e.target.value })}
                                    className="w-full border rounded px-3 py-2 h-32"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Material Type *</label>
                                <select
                                    value={resourceData.materialType}
                                    onChange={(e) => setResourceData({ ...resourceData, materialType: e.target.value as MaterialType })}
                                    className="w-full border rounded px-3 py-2"
                                    required
                                >
                                    <option value="">Select...</option>
                                    {Object.values(MaterialType).map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Subject *</label>
                                <select
                                    value={resourceData.subject}
                                    onChange={(e) => setResourceData({ ...resourceData, subject: e.target.value as Subject })}
                                    className="w-full border rounded px-3 py-2"
                                    required
                                >
                                    <option value="">Select...</option>
                                    {Object.values(Subject).map((subject) => (
                                        <option key={subject} value={subject}>{subject}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Grade Level *</label>
                                <select
                                    value={resourceData.gradeLevel}
                                    onChange={(e) => setResourceData({ ...resourceData, gradeLevel: e.target.value as GradeLevel })}
                                    className="w-full border rounded px-3 py-2"
                                    required
                                >
                                    <option value="">Select...</option>
                                    {Object.values(GradeLevel).map((grade) => (
                                        <option key={grade} value={grade}>{grade}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="border border-gray-300 px-6 py-2 rounded hover:bg-gray-50"
                                >
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
                                >
                                    {uploading ? 'Saving...' : 'Next'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Step 3: Confirmation */}
                {step === 3 && (
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-xl font-semibold mb-4">Step 3: Confirm and Publish</h2>

                        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-6 mb-6">
                            <h3 className="text-lg font-semibold mb-3 text-yellow-900">
                                Important: OER License Agreement
                            </h3>
                            <p className="text-yellow-900 mb-4">
                                You are about to publish this material as an Open Educational Resource. By continuing, you agree to <strong>irrevocably license this work under the Creative Commons CC BY-SA 4.0 license</strong>.
                            </p>
                            <p className="text-yellow-900 mb-4">
                                This means:
                            </p>
                            <ul className="list-disc list-inside text-yellow-900 space-y-2 mb-4">
                                <li>Others can share and adapt your work</li>
                                <li>You must be credited as the original author</li>
                                <li>Adaptations must be shared under the same license</li>
                                <li><strong>This action cannot be undone</strong></li>
                            </ul>
                            <p className="text-sm text-yellow-800">
                                License: <strong>CC BY-SA 4.0</strong>
                            </p>
                        </div>

                        <div className="mb-6">
                            <h3 className="font-semibold mb-2">Resource Summary:</h3>
                            <dl className="space-y-2">
                                <div><dt className="inline font-medium">Title:</dt> <dd className="inline">{resourceData.title}</dd></div>
                                <div><dt className="inline font-medium">Type:</dt> <dd className="inline">{resourceData.materialType}</dd></div>
                                <div><dt className="inline font-medium">Subject:</dt> <dd className="inline">{resourceData.subject}</dd></div>
                                <div><dt className="inline font-medium">Grade Level:</dt> <dd className="inline">{resourceData.gradeLevel}</dd></div>
                            </dl>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleSaveAsDraft}
                                className="border border-gray-300 px-6 py-2 rounded hover:bg-gray-50"
                            >
                                Save as Draft
                            </button>
                            <button
                                onClick={handlePublish}
                                disabled={uploading}
                                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 font-semibold"
                            >
                                {uploading ? 'Publishing...' : 'Confirm & Publish'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
