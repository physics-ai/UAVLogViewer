// UlogDataExtractor.js
// Extracts PX4 ULog (*.ulg) files using foxglove/ulog for UAVLogViewer
// To use: npm install @foxglove/ulog

import { ULog } from "@foxglove/ulog";

export class UlogDataExtractor {
    static parseULog(arrayBuffer) {
        // Parse the ULog file from an ArrayBuffer
        return new ULog(new Uint8Array(arrayBuffer));
    }

    static extractAttitude(ulog) {
        // PX4 attitude: usually in vehicle_attitude message
        const msg = ulog.dataList.find(d => d.name === "vehicle_attitude");
        if (!msg) return {};
        const attitudes = {};
        for (let i = 0; i < msg.data.q.length; i++) {
            // PX4 attitude is quaternion: q[0-3]
            attitudes[msg.data.timestamp[i]] = [
                msg.data.q[0][i],
                msg.data.q[1][i],
                msg.data.q[2][i],
                msg.data.q[3][i]
            ];
        }
        return attitudes;
    }

    static extractFlightModes(ulog) {
        // PX4 flight modes: vehicle_status.nav_state
        const msg = ulog.dataList.find(d => d.name === "vehicle_status");
        if (!msg) return [];
        const modes = [];
        for (let i = 0; i < msg.data.timestamp.length; i++) {
            modes.push([msg.data.timestamp[i], msg.data.nav_state[i]]);
        }
        return modes;
    }

    static extractEvents(ulog) {
        // Arm/disarm events: actuator_armed.armed
        const msg = ulog.dataList.find(d => d.name === "actuator_armed");
        if (!msg) return [];
        const events = [];
        let last = null;
        for (let i = 0; i < msg.data.timestamp.length; i++) {
            const state = msg.data.armed[i] ? "Armed" : "Disarmed";
            if (state !== last) {
                events.push([msg.data.timestamp[i], state]);
                last = state;
            }
        }
        return events;
    }

    static extractMission(ulog) {
        // Mission waypoints: mission_result, vehicle_mission
        const msg = ulog.dataList.find(d => d.name === "vehicle_mission");
        if (!msg) return [];
        const wps = [];
        for (let i = 0; i < msg.data.timestamp.length; i++) {
            wps.push([
                msg.data.lon[i],
                msg.data.lat[i],
                msg.data.alt[i]
            ]);
        }
        return wps;
    }

    static extractTrajectory(ulog) {
        // Trajectory: vehicle_local_position or vehicle_gps_position
        const msg = ulog.dataList.find(d => d.name === "vehicle_gps_position");
        if (!msg) return [];
        const trajectory = [];
        for (let i = 0; i < msg.data.timestamp.length; i++) {
            trajectory.push([
                msg.data.lon[i] * 1e-7,
                msg.data.lat[i] * 1e-7,
                msg.data.alt[i] * 1e-3,
                msg.data.timestamp[i]
            ]);
        }
        return trajectory;
    }

    static extractParams(ulog) {
        // Parameters: parameter_update
        const msg = ulog.dataList.find(d => d.name === "parameter_update");
        if (!msg) return [];
        const params = [];
        for (let i = 0; i < msg.data.timestamp.length; i++) {
            params.push([
                msg.data.timestamp[i],
                msg.data.param_id[i],
                msg.data.param_value[i]
            ]);
        }
        return params;
    }

    static extractTextMessages(ulog) {
        // Messages: log_message
        const msg = ulog.dataList.find(d => d.name === "log_message");
        if (!msg) return [];
        const texts = [];
        for (let i = 0; i < msg.data.timestamp.length; i++) {
            texts.push([
                msg.data.timestamp[i],
                msg.data.severity[i],
                msg.data.text[i]
            ]);
        }
        return texts;
    }
}
