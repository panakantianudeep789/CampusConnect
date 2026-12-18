const fs = require('fs');
const path = require('path');
const { Readable, Transform, Duplex, pipeline } = require('stream');
const { promisify } = require('util');

const pipelineAsync = promisify(pipeline);

/**
 * Generates a CSV report of student records using:
 * 1. Readable stream (source student records)
 * 2. Transform stream (formats each student object into a CSV row)
 * 3. Writable stream (fs.createWriteStream to save to disk)
 * 4. pipeline() for safe stream piping and automatic error handling
 */
const generateStudentCSVReport = async (students, outputFilePath) => {
    await fs.promises.mkdir(path.dirname(outputFilePath), { recursive: true });

    // 1. Readable stream from array of student objects
    let index = 0;
    const studentReadable = new Readable({
        objectMode: true,
        read() {
            if (index < students.length) {
                this.push(students[index]);
                index += 1;
            } else {
                this.push(null); // Signal end of stream
            }
        }
    });

    // 2. Transform stream to convert student objects to CSV lines
    let headerWritten = false;
    const csvTransform = new Transform({
        objectMode: true,
        transform(student, encoding, callback) {
            try {
                let chunk = '';
                if (!headerWritten) {
                    chunk += 'StudentID,Name,Email,Department,Year,Phone\n';
                    headerWritten = true;
                }
                const name = (student.userId?.name || '').replace(/,/g, ' ');
                const email = student.userId?.email || '';
                const line = `${student.studentId},${name},${email},${student.department},${student.year},${student.phone || ''}\n`;
                callback(null, chunk + line);
            } catch (err) {
                callback(err);
            }
        }
    });

    // 3. Writable stream to write the CSV file
    const fileWritable = fs.createWriteStream(outputFilePath, { encoding: 'utf8' });

    // 4. Pipe streams together with error handling
    await pipelineAsync(studentReadable, csvTransform, fileWritable);
    return outputFilePath;
};

/**
 * DUPLEX STREAM DEMONSTRATION (Module 7):
 * A Duplex stream implements both Readable and Writable interfaces.
 * Data written to it is transformed/echoed and can be read back.
 */
const createEchoDuplexStream = () => {
    return new Duplex({
        write(chunk, encoding, callback) {
            this.push(`[Duplex Echo] ${chunk.toString()}`);
            callback();
        },
        read() {}
    });
};

module.exports = {
    generateStudentCSVReport,
    createEchoDuplexStream
};
