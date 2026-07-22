CREATE TABLE verification_workflows (
    id UUID PRIMARY KEY,
    state VARCHAR(50) NOT NULL,
    context JSONB NOT NULL,
    version INT NOT NULL DEFAULT 1,
    metrics JSONB NOT NULL,
    execution_status VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

CREATE TABLE verification_workflow_checkpoints (
    id UUID PRIMARY KEY,
    workflow_id UUID NOT NULL REFERENCES verification_workflows(id),
    snapshot JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_checkpoints_workflow_id ON verification_workflow_checkpoints(workflow_id);

CREATE TABLE verification_workflow_history (
    id UUID PRIMARY KEY,
    workflow_id UUID NOT NULL REFERENCES verification_workflows(id),
    version INT NOT NULL,
    previous_state VARCHAR(50),
    new_state VARCHAR(50) NOT NULL,
    actor UUID NOT NULL,
    trace_id VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
