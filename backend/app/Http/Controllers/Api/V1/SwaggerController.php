<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;

/**
 * @OA\Info(
 *     title="Hospital Management System API",
 *     version="1.0.0",
 *     description="Enterprise HMS API with auth, patients, appointments, queue, encounters, lab, pharmacy, billing"
 * )
 *
 * @OA\SecurityScheme(
 *     securityScheme="sanctum",
 *     type="http",
 *     scheme="bearer",
 *     bearerFormat="JWT",
 *     description="Laravel Sanctum token"
 * )
 *
 * @OA\Tag(name="Auth", description="Authentication")
 * @OA\Tag(name="Patients", description="Patient management")
 * @OA\Tag(name="Appointments", description="Appointments and scheduling")
 * @OA\Tag(name="Queue", description="Visit queue")
 * @OA\Tag(name="Encounters", description="Clinical encounters")
 */
class SwaggerController extends Controller
{
    //
}
